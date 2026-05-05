from flask import Flask, render_template, request, jsonify
import random
import string
import hashlib
from cryptography.fernet import Fernet

app = Flask(__name__)

UPPER = string.ascii_uppercase
LOWER = string.ascii_lowercase
DIGITS = string.digits
SPECIAL = '!@#$%^&*()_+[]{}|;:,.<>?'
SIMILAR = 'l1I0O'

def generate_password(length=14, use_upper=True, use_lower=True, use_digits=True, use_special=True, no_similar=False, avoid_repeat=False):
    pool = ''
    if use_upper: pool += UPPER
    if use_lower: pool += LOWER
    if use_digits: pool += DIGITS
    if use_special: pool += SPECIAL
    
    if no_similar:
        filtered = ''
        for ch in pool:
            if ch not in SIMILAR:
                filtered += ch
        pool = filtered
    
    if not pool:
        return 'Ошибка'
    
    for _ in range(100):
        result = []
        last_char = ''
        
        for i in range(length):
            available = pool
            if avoid_repeat and last_char and last_char in available:
                available = available.replace(last_char, '')
                if not available:
                    available = pool
            char = random.choice(available)
            result.append(char)
            last_char = char
        
        password = ''.join(result)
        
        types_used = 0
        if use_upper and any(c in UPPER for c in password): types_used += 1
        if use_lower and any(c in LOWER for c in password): types_used += 1
        if use_digits and any(c in DIGITS for c in password): types_used += 1
        if use_special and any(c in SPECIAL for c in password): types_used += 1
        
        required_types = sum([use_upper, use_lower, use_digits, use_special])
        if required_types > 1 and types_used < 2:
            continue
        
        return password
    
    return ''.join(random.choice(pool) for _ in range(length))

def check_strength(password):
    score = 0
    length = len(password)
    
    if length >= 10: score += 1
    if length >= 14: score += 1
    if length >= 18: score += 1
    if any(c in UPPER for c in password): score += 1
    if any(c in LOWER for c in password): score += 1
    if any(c in DIGITS for c in password): score += 1
    if any(c in SPECIAL for c in password): score += 1
    if len(set(password)) >= length * 0.7: score += 1
    
    if score < 4: return 'weak'
    elif score < 6: return 'medium'
    else: return 'strong'

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/crypto')
def crypto():
    return render_template('crypto.html')

@app.route('/hash')
def hash_page():
    return render_template('hash.html')

@app.route('/generate', methods=['POST'])
def generate():
    data = request.get_json()
    password = generate_password(
        length=int(data.get('length', 14)),
        use_upper=data.get('uppercase', True),
        use_lower=data.get('lowercase', True),
        use_digits=data.get('digits', True),
        use_special=data.get('special', True),
        no_similar=data.get('noSimilar', False),
        avoid_repeat=data.get('avoidRepeat', False)
    )
    strength = check_strength(password)
    return jsonify({'password': password, 'strength': strength})

@app.route('/encrypt', methods=['POST'])
def encrypt():
    data = request.get_json()
    text = data.get('text', '')
    key = Fernet.generate_key()
    f = Fernet(key)
    encrypted = f.encrypt(text.encode())
    return jsonify({
        'encrypted': encrypted.decode(),
        'key': key.decode()
    })

@app.route('/decrypt', methods=['POST'])
def decrypt():
    data = request.get_json()
    encrypted = data.get('encrypted', '').encode()
    key = data.get('key', '').encode()
    try:
        f = Fernet(key)
        decrypted = f.decrypt(encrypted)
        return jsonify({'decrypted': decrypted.decode()})
    except:
        return jsonify({'error': 'Ошибка расшифровки'})

@app.route('/gen-hash', methods=['POST'])
def gen_hash():
    data = request.get_json()
    text = data.get('text', '')
    algo = data.get('algo', 'md5')
    
    text_bytes = text.encode()
    
    if algo == 'md5':
        result = hashlib.md5(text_bytes).hexdigest()
    elif algo == 'sha1':
        result = hashlib.sha1(text_bytes).hexdigest()
    elif algo == 'sha256':
        result = hashlib.sha256(text_bytes).hexdigest()
    elif algo == 'sha512':
        result = hashlib.sha512(text_bytes).hexdigest()
    else:
        result = hashlib.md5(text_bytes).hexdigest()
    
    return jsonify({'hash': result})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)