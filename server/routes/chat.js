const express = require('express');
const router = express.Router();
const db = require('../db');

// Send Message
router.post('/send_message', async (req, res) => {
    const { chat_id, sender_role, message } = req.body;
    if (!chat_id || !sender_role || !message) {
        return res.json({ status: 'error', message: 'Missing data.' });
    }

    try {
        const [chat] = await db.execute('SELECT is_active FROM chats WHERE id = ?', [chat_id]);
        if (chat.length === 0 || !chat[0].is_active) {
            return res.json({ status: 'error', message: 'This chat is no longer active.' });
        }

        await db.execute('INSERT INTO messages (chat_id, sender_role, message) VALUES (?, ?, ?)', [chat_id, sender_role, message]);
        res.json({ status: 'success', message: 'Message sent.' });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Get Messages
router.get('/get_messages', async (req, res) => {
    const { chat_id } = req.query;
    if (!chat_id) {
        return res.json({ status: 'error', message: 'Missing chat ID.' });
    }

    try {
        const [rows] = await db.execute('SELECT * FROM messages WHERE chat_id = ? ORDER BY sent_at ASC', [chat_id]);
        res.json({ status: 'success', data: rows });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Get Chat Details
router.get('/get_chat_details', async (req, res) => {
    const { chat_id } = req.query;
    if (!chat_id) return res.json({ status: 'error', message: 'Missing chat_id.' });

    try {
        const sql = `
            SELECT c.*, a.request_id, latest.visit_status 
            FROM chats c 
            JOIN appointments a ON c.appointment_id = a.id 
            LEFT JOIN (
                SELECT request_id, visit_status 
                FROM appointments 
                WHERE id IN (SELECT MAX(id) FROM appointments GROUP BY request_id)
            ) latest ON a.request_id = latest.request_id
            WHERE c.id = ?
        `;
        const [rows] = await db.execute(sql, [chat_id]);
        if (rows.length > 0) {
            res.json({ status: 'success', data: rows[0] });
        } else {
            res.json({ status: 'error', message: 'Chat details not found.' });
        }
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// ═══════════════════════════════════════════════
// AI CHAT SESSION MANAGEMENT
// ═══════════════════════════════════════════════

// Create AI Chat Sessions Table (auto-init)
(async () => {
    try {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS ai_chat_sessions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                user_role VARCHAR(20) NOT NULL DEFAULT 'patient',
                title VARCHAR(255) DEFAULT 'New Chat',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        // Add session_id column to ai_chats if it doesn't exist
        try {
            await db.execute(`ALTER TABLE ai_chats ADD COLUMN session_id INT DEFAULT NULL`);
        } catch (e) {
            // Column already exists, ignore
        }
        console.log("AI Chat Sessions table initialized.");
    } catch (err) {
        console.error("AI Chat Sessions init error:", err.message);
    }
})();

// Create New Chat Session
router.post('/ai_chat_session/create', async (req, res) => {
    const { user_id, role } = req.body;
    if (!user_id || !role) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        const [result] = await db.execute(
            'INSERT INTO ai_chat_sessions (user_id, user_role, title) VALUES (?, ?, ?)',
            [user_id, role.toLowerCase(), 'New Chat']
        );
        res.json({ status: 'success', data: { session_id: result.insertId, title: 'New Chat' } });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// List All Chat Sessions
router.get('/ai_chat_sessions', async (req, res) => {
    const { user_id, role } = req.query;
    if (!user_id || !role) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        const [sessions] = await db.execute(
            `SELECT s.*, 
                (SELECT message FROM ai_chats WHERE session_id = s.id ORDER BY created_at DESC LIMIT 1) as last_message
             FROM ai_chat_sessions s 
             WHERE s.user_id = ? AND s.user_role = ?
             ORDER BY s.updated_at DESC`,
            [user_id, role.toLowerCase()]
        );
        res.json({ status: 'success', data: sessions });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Get Messages for a Session
router.get('/ai_chat_history', async (req, res) => {
    const { user_id, role, session_id } = req.query;
    if (!user_id || !role) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        let query = 'SELECT * FROM ai_chats WHERE user_id = ? AND user_role = ?';
        let params = [user_id, role.toLowerCase()];
        
        if (session_id) {
            query += ' AND session_id = ?';
            params.push(session_id);
        }
        query += ' ORDER BY created_at ASC';

        const [rows] = await db.execute(query, params);
        res.json({ status: 'success', data: rows });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Save AI Chat Message (POST)
router.post('/ai_chat_history', async (req, res) => {
    const { user_id, role, message, response, session_id } = req.body;
    if (!user_id || !role) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        await db.execute(
            'INSERT INTO ai_chats (user_id, user_role, message, response, session_id) VALUES (?, ?, ?, ?, ?)',
            [user_id, role.toLowerCase(), message, response, session_id || null]
        );

        // Update session title from first message
        if (session_id) {
            const [existing] = await db.execute(
                'SELECT title FROM ai_chat_sessions WHERE id = ?', [session_id]
            );
            if (existing.length > 0 && existing[0].title === 'New Chat') {
                const title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
                await db.execute('UPDATE ai_chat_sessions SET title = ? WHERE id = ?', [title, session_id]);
            }
            // Touch updated_at
            await db.execute('UPDATE ai_chat_sessions SET updated_at = NOW() WHERE id = ?', [session_id]);
        }

        res.json({ status: 'success', message: 'History saved.' });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Delete Chat Session
router.post('/ai_chat_session/delete', async (req, res) => {
    const { session_id, user_id } = req.body;
    if (!session_id || !user_id) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        await db.execute('DELETE FROM ai_chats WHERE session_id = ? AND user_id = ?', [session_id, user_id]);
        await db.execute('DELETE FROM ai_chat_sessions WHERE id = ? AND user_id = ?', [session_id, user_id]);
        res.json({ status: 'success', message: 'Session deleted.' });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Rename Chat Session
router.post('/ai_chat_session/update', async (req, res) => {
    const { session_id, user_id, title } = req.body;
    if (!session_id || !user_id || !title) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        await db.execute('UPDATE ai_chat_sessions SET title = ? WHERE id = ? AND user_id = ?', [title, session_id, user_id]);
        res.json({ status: 'success', message: 'Session renamed.' });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Delete All Chat Sessions
router.post('/ai_chat_session/delete_all', async (req, res) => {
    const { user_id, role } = req.body;
    if (!user_id || !role) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        const [sessions] = await db.execute('SELECT id FROM ai_chat_sessions WHERE user_id = ? AND user_role = ?', [user_id, role.toLowerCase()]);
        const sessionIds = sessions.map(s => s.id);
        
        if (sessionIds.length > 0) {
            await db.execute(`DELETE FROM ai_chats WHERE session_id IN (${sessionIds.join(',')})`);
            await db.execute('DELETE FROM ai_chat_sessions WHERE user_id = ? AND user_role = ?', [user_id, role.toLowerCase()]);
        }
        
        res.json({ status: 'success', message: 'All sessions purged.' });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Clear history for a session
router.post('/ai_chat_history/clear', async (req, res) => {
    const { session_id, user_id } = req.body;
    if (!session_id || !user_id) return res.json({ status: 'error', message: 'Missing parameters.' });

    try {
        await db.execute('DELETE FROM ai_chats WHERE session_id = ? AND user_id = ?', [session_id, user_id]);
        res.json({ status: 'success', message: 'History cleared.' });
    } catch (err) {
        res.json({ status: 'error', message: err.message });
    }
});

// Initialize Chat (or retrieve existing)
router.post('/init_chat', async (req, res) => {
    const { request_id } = req.body;

    if (!request_id) {
        return res.json({ status: 'error', message: 'Missing request_id.' });
    }

    try {
        // Find appointment for this request
        const [appRows] = await db.execute('SELECT id FROM appointments WHERE request_id = ? ORDER BY id DESC LIMIT 1', [request_id]);

        let appId = null;
        if (appRows.length > 0) {
            appId = appRows[0].id; // Use most recent appointment for this request
        } else {
            // If no appointment exists, we cannot link a chat to an appointment yet.
            // But verified by checking 'status', maybe check if pending?
            // For now, if no appointment, we can't Init chat.
            return res.json({ status: 'error', message: 'No appointment found for this request. Cannot initialize chat.' });
        }

        // Check for existing chat
        const [chatRows] = await db.execute('SELECT id FROM chats WHERE appointment_id = ?', [appId]);
        if (chatRows.length > 0) {
            return res.json({ status: 'success', chat_id: chatRows[0].id, already_exists: true });
        }

        // Create new chat
        const [appDetails] = await db.execute(`
            SELECT cr.patient_id, cr.dentist_id 
            FROM appointments a 
            JOIN consultation_requests cr ON a.request_id = cr.id 
            WHERE a.id = ?
        `, [appId]);

        if (appDetails.length === 0) {
            return res.json({ status: 'error', message: 'Appointment details not found.' });
        }

        const { patient_id, dentist_id } = appDetails[0];

        const [result] = await db.execute(
            'INSERT INTO chats (patient_id, dentist_id, appointment_id, is_active) VALUES (?, ?, ?, 1)',
            [patient_id, dentist_id, appId]
        );

        return res.json({ status: 'success', chat_id: result.insertId, created_new: true });

    } catch (err) {
        return res.json({ status: 'error', message: err.message });
    }
});

module.exports = router;
