from flask import Flask, request, render_template, redirect, url_for, session, flash
from flask_bcrypt import Bcrypt
from pymongo import MongoClient
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from itsdangerous import URLSafeTimedSerializer as Serializer

app = Flask(__name__)
bcrypt = Bcrypt(app)

# Clave secreta para sesiones
app.secret_key = "advpjsh"

# Configuración de MongoDB Atlas
client = MongoClient("mongodb+srv://yael:yrQXgA3eErHJqERx@uptlax.z0qdy.mongodb.net/?retryWrites=true&w=majority&appName=UPTlax")
db = client['bd1'] 
usuarios_col = db['Usuarios']
conserjes_col = db['conserjes']
directores_col = db['Director']
salones_col = db['salones']

# Configuración de SendGrid
SENDGRID_API_KEY = 'SG.Bfrb-xXpSqeLSdMFjQC6xA.TEGFAK9xYHjR1J9LyMGevrVAZGBGpsIptxwtdHdI8' 


# Función para enviar correo electrónico
def enviar_email(destinatario, asunto, cuerpo):
    mensaje = Mail(
        from_email='yairhernandezislas@gmail.com',
        to_emails=destinatario,
        subject=asunto,
        html_content=cuerpo
    )
    try:
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        response = sg.send(mensaje)
        print(f"Correo enviado con éxito. Status code: {response.status_code}")
    except Exception as e:
        print(f"Error al enviar el correo: {e}")


@app.route('/')
def seleccionar_rol():
    return render_template('seleccionar_rol.html')

@app.route('/seleccionar_rol', methods=['POST'])
def redireccionar_login():
    rol = request.form.get('rol')
    if rol in ['director', 'conserje', 'jefe']:
        return redirect(url_for(f'login_{rol}'))
    return redirect(url_for('seleccionar_rol'))

@app.route('/login_conserje')
def login_conserje():
    return render_template('login_conserje.html')

@app.route('/login_director')
def login_director():
    return render_template('login_director.html')

@app.route('/login/jefe')
def login_jefe():
    return render_template('login.html')

@app.route('/registro', methods=['GET', 'POST'])
def registro():
    if request.method == 'POST':
        usuario = request.form['usuario']
        email = request.form['email']
        contrasena = request.form['contrasena']

        if usuarios_col.find_one({'email': email}):
            flash("El correo electrónico ya está registrado.")
            return redirect(url_for('registro'))

        hashed_password = bcrypt.generate_password_hash(contrasena).decode('utf-8')

        usuarios_col.insert_one({
            'usuario': usuario,
            'email': email,
            'contrasena': hashed_password,
        })

        session['usuario'] = usuario
        return redirect(url_for('pagina_principal'))

    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        usuario = request.form['usuario']
        contrasena = request.form['contrasena']

        user = usuarios_col.find_one({'usuario': usuario})

        if user and bcrypt.check_password_hash(user['contrasena'], contrasena):
            session['usuario'] = usuario
            return redirect(url_for('pagina_principal'))
        else:
            flash("Usuario o contraseña incorrectos.")
            return render_template('login.html')

    return render_template('login.html')

@app.route('/pagina_principal')
def pagina_principal():
    if 'usuario' not in session:
        return redirect(url_for('login'))
    return render_template('index.html', usuario=session['usuario'])

@app.route('/salones')
def salones():
    return render_template('salones.html')

@app.route('/acerca')
def acerca():
    return render_template('Acerca.html')

@app.route('/redes')
def redes():
    return render_template('Redes.html')

@app.route('/mi_perfil')
def mi_perfil():
    if 'usuario' not in session:
        return redirect(url_for('login'))
    
    usuario = session['usuario']
    user_data = usuarios_col.find_one({'usuario': usuario})
    return render_template('mi_perfil.html', usuario=user_data['usuario'], email=user_data['email'])

# 🟢 Recuperar contraseña
@app.route('/recuperar_contrasena', methods=['GET', 'POST'])
def recuperar_contrasena():
    if request.method == 'POST':
        email = request.form['email']
        usuario = usuarios_col.find_one({'email': email})

        if usuario:
            token = Serializer.dumps(email, salt='password-reset-salt')
            enlace = url_for('restablecer_contrasena', token=token, _external=True)
            asunto = "Recuperación de contraseña"
            cuerpo = f"""
            <p>Hola, hemos recibido una solicitud para restablecer tu contraseña.</p>
            <p>Si no solicitaste este cambio, ignora este mensaje.</p>
            <p>Para restablecer tu contraseña, haz clic en el siguiente enlace:</p>
            <a href="{enlace}">Restablecer contraseña</a>
            """
            enviar_email(email, asunto, cuerpo)
            flash("Te hemos enviado un correo para recuperar tu contraseña.", "success")
        else:
            flash("El correo electrónico no está registrado.", "error")

    return render_template('recuperar_contrasena.html')

# 🟢 Restablecer contraseña
@app.route('/restablecer_contrasena/<token>', methods=['GET', 'POST'])
def restablecer_contrasena(token):
    try:
        email = Serializer.loads(token, salt='password-reset-salt', max_age=3600)
    except:
        flash("El enlace de restablecimiento ha caducado o es inválido.", "error")
        return redirect(url_for('recuperar_contrasena'))

    if request.method == 'POST':
        nueva_contrasena = request.form['nueva_contrasena']
        hashed_password = bcrypt.generate_password_hash(nueva_contrasena).decode('utf-8')
        usuarios_col.update_one({'email': email}, {'$set': {'contrasena': hashed_password}})
        flash("Tu contraseña ha sido restablecida con éxito.", "success")
        return redirect(url_for('login'))

    return render_template('restablecer_contrasena.html')

@app.route('/logout')
def logout():
    session.pop('usuario', None)
    return redirect(url_for('seleccionar_rol'))

if __name__ == '__main__':
    app.run(debug=True)