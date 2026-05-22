import sqlite3
import os
import json
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'jade.db')


def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute('PRAGMA journal_mode=WAL')
    conn.execute('PRAGMA foreign_keys=ON')
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS bead (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            material TEXT,
            origin TEXT,
            count INTEGER DEFAULT 0,
            size TEXT,
            weight REAL DEFAULT 0,
            color TEXT,
            texture TEXT,
            notes TEXT,
            created_at TEXT DEFAULT (datetime('now','localtime')),
            updated_at TEXT DEFAULT (datetime('now','localtime'))
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS bead_photo (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bead_id INTEGER NOT NULL,
            original_path TEXT NOT NULL,
            corrected_path TEXT,
            gray_card_detected INTEGER DEFAULT 0,
            dev_r REAL,
            dev_g REAL,
            dev_b REAL,
            color_temp REAL,
            created_at TEXT DEFAULT (datetime('now','localtime')),
            FOREIGN KEY (bead_id) REFERENCES bead(id) ON DELETE CASCADE
        )
    ''')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_bead_photo_bead_id ON bead_photo(bead_id)')
    conn.commit()
    conn.close()


def create_bead(data):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO bead (name, material, origin, count, size, weight, color, texture, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        data.get('name', ''),
        data.get('material', ''),
        data.get('origin', ''),
        data.get('count', 0),
        data.get('size', ''),
        data.get('weight', 0),
        data.get('color', ''),
        data.get('texture', ''),
        data.get('notes', '')
    ))
    conn.commit()
    bead_id = cursor.lastrowid
    cursor.execute('SELECT * FROM bead WHERE id = ?', (bead_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_bead(bead_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM bead WHERE id = ?', (bead_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_all_beads():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM bead ORDER BY created_at DESC')
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def update_bead(bead_id, data):
    conn = get_db()
    cursor = conn.cursor()
    fields = []
    values = []
    for key in ['name', 'material', 'origin', 'count', 'size', 'weight', 'color', 'texture', 'notes']:
        if key in data:
            fields.append(f'{key} = ?')
            values.append(data[key])
    if not fields:
        conn.close()
        return get_bead(bead_id)
    fields.append("updated_at = datetime('now','localtime')")
    values.append(bead_id)
    cursor.execute(f'UPDATE bead SET {", ".join(fields)} WHERE id = ?', values)
    conn.commit()
    conn.close()
    return get_bead(bead_id)


def delete_bead(bead_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM bead WHERE id = ?', (bead_id,))
    deleted = cursor.rowcount
    conn.commit()
    conn.close()
    return deleted > 0


def create_photo(data):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO bead_photo (bead_id, original_path, corrected_path, gray_card_detected, dev_r, dev_g, dev_b, color_temp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        data['bead_id'],
        data['original_path'],
        data.get('corrected_path'),
        1 if data.get('gray_card_detected') else 0,
        data.get('dev_r'),
        data.get('dev_g'),
        data.get('dev_b'),
        data.get('color_temp')
    ))
    conn.commit()
    photo_id = cursor.lastrowid
    cursor.execute('SELECT * FROM bead_photo WHERE id = ?', (photo_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_photos_by_bead(bead_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM bead_photo WHERE bead_id = ? ORDER BY created_at DESC', (bead_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_photo(photo_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM bead_photo WHERE id = ?', (photo_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def delete_photo(photo_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT original_path, corrected_path FROM bead_photo WHERE id = ?', (photo_id,))
    row = cursor.fetchone()
    cursor.execute('DELETE FROM bead_photo WHERE id = ?', (photo_id,))
    deleted = cursor.rowcount
    conn.commit()
    conn.close()
    return (dict(row) if row else None), deleted > 0
