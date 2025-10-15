const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Initialize SQLite database
const db = new sqlite3.Database('./waitlist.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        // Create tables if they don't exist
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Waitlist clicks table
        db.run(`CREATE TABLE IF NOT EXISTS waitlist_clicks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT,
            plan TEXT,
            instagram TEXT,
            ip_address TEXT,
            user_agent TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Statistics table
        db.run(`CREATE TABLE IF NOT EXISTS statistics (
            id INTEGER PRIMARY KEY,
            total_clicks INTEGER DEFAULT 0,
            unique_visitors INTEGER DEFAULT 0,
            last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Insert initial statistics if empty
        db.get("SELECT COUNT(*) as count FROM statistics", (err, row) => {
            if (err) {
                console.error('Error checking statistics:', err);
            } else if (row.count === 0) {
                db.run("INSERT INTO statistics (total_clicks, unique_visitors) VALUES (0, 0)");
            }
        });
    });
}

// API Routes

// Get current statistics
app.get('/api/stats', (req, res) => {
    db.get("SELECT * FROM statistics WHERE id = 1", (err, row) => {
        if (err) {
            console.error('Error fetching stats:', err);
            res.status(500).json({ error: 'Failed to fetch statistics' });
        } else {
            res.json({
                totalClicks: row.total_clicks,
                uniqueVisitors: row.unique_visitors,
                lastUpdated: row.last_updated
            });
        }
    });
});

// Track waitlist click
app.post('/api/track-click', (req, res) => {
    const { email, plan, instagram } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');

    // Insert click record
    db.run(
        `INSERT INTO waitlist_clicks (email, plan, instagram, ip_address, user_agent) 
         VALUES (?, ?, ?, ?, ?)`,
        [email, plan, instagram, ipAddress, userAgent],
        function(err) {
            if (err) {
                console.error('Error inserting click:', err);
                res.status(500).json({ error: 'Failed to track click' });
                return;
            }

            // Update statistics
            db.run(
                `UPDATE statistics 
                 SET total_clicks = total_clicks + 1,
                     unique_visitors = (SELECT COUNT(DISTINCT ip_address) FROM waitlist_clicks),
                     last_updated = CURRENT_TIMESTAMP 
                 WHERE id = 1`,
                (err) => {
                    if (err) {
                        console.error('Error updating statistics:', err);
                    }
                }
            );

            res.json({ 
                success: true, 
                message: 'Click tracked successfully',
                clickId: this.lastID
            });
        }
    );
});

// Get recent clicks (for admin purposes)
app.get('/api/recent-clicks', (req, res) => {
    const limit = req.query.limit || 10;
    
    db.all(
        `SELECT email, plan, instagram, timestamp, ip_address 
         FROM waitlist_clicks 
         ORDER BY timestamp DESC 
         LIMIT ?`,
        [limit],
        (err, rows) => {
            if (err) {
                console.error('Error fetching recent clicks:', err);
                res.status(500).json({ error: 'Failed to fetch recent clicks' });
            } else {
                res.json(rows);
            }
        }
    );
});

// Get plan distribution
app.get('/api/plan-stats', (req, res) => {
    db.all(
        `SELECT plan, COUNT(*) as count 
         FROM waitlist_clicks 
         WHERE plan IS NOT NULL 
         GROUP BY plan 
         ORDER BY count DESC`,
        (err, rows) => {
            if (err) {
                console.error('Error fetching plan stats:', err);
                res.status(500).json({ error: 'Failed to fetch plan statistics' });
            } else {
                res.json(rows);
            }
        }
    );
});

// Admin endpoints

// Get detailed analytics
app.get('/api/admin/analytics', (req, res) => {
    const queries = {
        totalClicks: "SELECT COUNT(*) as count FROM waitlist_clicks",
        uniqueVisitors: "SELECT COUNT(DISTINCT ip_address) as count FROM waitlist_clicks",
        planDistribution: `SELECT plan, COUNT(*) as count 
                          FROM waitlist_clicks 
                          WHERE plan IS NOT NULL 
                          GROUP BY plan 
                          ORDER BY count DESC`,
        dailySignups: `SELECT DATE(timestamp) as date, COUNT(*) as count 
                       FROM waitlist_clicks 
                       GROUP BY DATE(timestamp) 
                       ORDER BY date DESC 
                       LIMIT 30`,
        recentSignups: `SELECT email, plan, instagram, ip_address, timestamp 
                        FROM waitlist_clicks 
                        ORDER BY timestamp DESC 
                        LIMIT 100`
    };

    const results = {};
    let completed = 0;
    const totalQueries = Object.keys(queries).length;

    Object.keys(queries).forEach(key => {
        db.all(queries[key], (err, rows) => {
            if (err) {
                console.error(`Error fetching ${key}:`, err);
                results[key] = [];
            } else {
                results[key] = rows;
            }
            
            completed++;
            if (completed === totalQueries) {
                res.json(results);
            }
        });
    });
});

// Get detailed signup data
app.get('/api/admin/signups', (req, res) => {
    const limit = req.query.limit || 50;
    const offset = req.query.offset || 0;
    
    db.all(
        `SELECT email, plan, instagram, ip_address, user_agent, timestamp 
         FROM waitlist_clicks 
         ORDER BY timestamp DESC 
         LIMIT ? OFFSET ?`,
        [limit, offset],
        (err, rows) => {
            if (err) {
                console.error('Error fetching signups:', err);
                res.status(500).json({ error: 'Failed to fetch signups' });
            } else {
                res.json(rows);
            }
        }
    );
});

// Get signup statistics by date range
app.get('/api/admin/date-stats', (req, res) => {
    const { startDate, endDate } = req.query;
    
    let query = `SELECT DATE(timestamp) as date, COUNT(*) as count 
                 FROM waitlist_clicks`;
    let params = [];
    
    if (startDate && endDate) {
        query += ` WHERE DATE(timestamp) BETWEEN ? AND ?`;
        params = [startDate, endDate];
    }
    
    query += ` GROUP BY DATE(timestamp) ORDER BY date DESC`;
    
    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Error fetching date stats:', err);
            res.status(500).json({ error: 'Failed to fetch date statistics' });
        } else {
            res.json(rows);
        }
    });
});

// Export data as CSV
app.get('/api/admin/export', (req, res) => {
    db.all(
        `SELECT email, plan, instagram, ip_address, timestamp 
         FROM waitlist_clicks 
         ORDER BY timestamp DESC`,
        (err, rows) => {
            if (err) {
                console.error('Error exporting data:', err);
                res.status(500).json({ error: 'Failed to export data' });
                return;
            }
            
            // Convert to CSV
            const csvHeader = 'Email,Plan,Instagram,IP Address,Timestamp\n';
            const csvData = rows.map(row => 
                `"${row.email}","${row.plan || ''}","${row.instagram || ''}","${row.ip_address}","${row.timestamp}"`
            ).join('\n');
            
            const csv = csvHeader + csvData;
            
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="jyzu-waitlist-export.csv"');
            res.send(csv);
        }
    );
});

// Get system health
app.get('/api/admin/health', (req, res) => {
    db.get("SELECT COUNT(*) as total FROM waitlist_clicks", (err, row) => {
        if (err) {
            res.status(500).json({ 
                status: 'error', 
                message: 'Database connection failed',
                timestamp: new Date().toISOString()
            });
        } else {
            res.json({
                status: 'healthy',
                database: 'connected',
                totalRecords: row.total,
                timestamp: new Date().toISOString(),
                uptime: process.uptime()
            });
        }
    });
});

// Serve the main website
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Simple admin authentication middleware
function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    const adminPassword = process.env.ADMIN_PASSWORD || 'jyzu2024';
    
    if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
        return res.status(401).json({ error: 'Unauthorized access' });
    }
    
    next();
}

// Serve admin dashboard with auth
app.get('/admin', (req, res) => {
    // Simple password check via query parameter for demo
    const password = req.query.password;
    const adminPassword = process.env.ADMIN_PASSWORD || 'jyzu2024';
    
    if (password !== adminPassword) {
        return res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Jyzu Analytics - Admin Access</title>
                <style>
                    body { 
                        font-family: Inter, sans-serif; 
                        background: linear-gradient(135deg, #E6F3FF 0%, #87CEEB 100%);
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        margin: 0;
                    }
                    .auth-container {
                        background: rgba(255, 255, 255, 0.95);
                        padding: 3rem;
                        border-radius: 20px;
                        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
                        text-align: center;
                        max-width: 400px;
                        width: 90%;
                    }
                    .auth-logo { font-size: 3rem; margin-bottom: 1rem; }
                    h1 { color: #2C3E50; margin-bottom: 2rem; }
                    input { 
                        width: 100%; 
                        padding: 1rem; 
                        border: 2px solid #ddd; 
                        border-radius: 10px; 
                        margin-bottom: 1rem;
                        font-size: 1rem;
                    }
                    button { 
                        background: linear-gradient(135deg, #FF8C42, #FF69B4);
                        color: white; 
                        border: none; 
                        padding: 1rem 2rem; 
                        border-radius: 10px; 
                        font-size: 1rem; 
                        font-weight: 600; 
                        cursor: pointer;
                        width: 100%;
                    }
                    button:hover { transform: translateY(-2px); }
                    .error { color: #dc3545; margin-top: 1rem; }
                </style>
            </head>
            <body>
                <div class="auth-container">
                    <div class="auth-logo">🎯</div>
                    <h1>Admin Access Required</h1>
                    <form method="GET">
                        <input type="password" name="password" placeholder="Enter admin password" required>
                        <button type="submit">Access Dashboard</button>
                    </form>
                    ${req.query.password ? '<p class="error">Invalid password. Try: jyzu2024</p>' : ''}
                </div>
            </body>
            </html>
        `);
    }
    
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Jyzu Analytics Backend Server running on port ${PORT}`);
    console.log(`📊 API Endpoints:`);
    console.log(`   GET  /api/stats - Get current statistics`);
    console.log(`   POST /api/track-click - Track waitlist click`);
    console.log(`   GET  /api/recent-clicks - Get recent clicks`);
    console.log(`   GET  /api/plan-stats - Get plan distribution`);
    console.log(`🌐 Website: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('✅ Database connection closed');
        }
        process.exit(0);
    });
});
