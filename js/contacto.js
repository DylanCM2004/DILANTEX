// Clase principal para funcionalidades de contacto
class ContactoManager {
    constructor() {
        this.whatsappBtn = document.getElementById('btn-whatsapp-gigante');
        this.contactForm = document.getElementById('contact-form');
        this.motivoSelect = document.getElementById('motivo');
        this.comentarioTextarea = document.getElementById('comentario');
        
        // Bandera para saber si ya se intentó enviar
        this.formSubmitted = false;
        
        this.init();
    }
    
    init() {
        this.setupWhatsAppButton();
        this.setupFormValidation();
        this.setupMotivoChange();
        
        // NO validar campos al inicio, solo cuando se intente enviar o después de interactuar
        // Pero con un enfoque diferente: marcar como "touched" después de que el usuario escriba
        this.setupFieldTracking();
    }
    
    setupWhatsAppButton() {
        this.whatsappBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.openWhatsApp();
        });
    }
    
    // Nueva función: rastrear cuando el usuario interactúa con un campo
    setupFieldTracking() {
        const inputs = this.contactForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            // Marcar como "touched" cuando el usuario escribe o selecciona
            input.addEventListener('input', () => {
                if (input.getAttribute('data-touched') !== 'true') {
                    input.setAttribute('data-touched', 'true');
                }
                // Solo validar si ya se intentó enviar o si el campo ya fue tocado
                if (this.formSubmitted || input.getAttribute('data-touched') === 'true') {
                    this.validarCampo(input);
                }
            });
            
            input.addEventListener('change', () => {
                if (input.getAttribute('data-touched') !== 'true') {
                    input.setAttribute('data-touched', 'true');
                }
                if (this.formSubmitted || input.getAttribute('data-touched') === 'true') {
                    this.validarCampo(input);
                }
            });
            
            input.addEventListener('blur', () => {
                // En blur, solo validar si ya se intentó enviar
                if (this.formSubmitted) {
                    this.validarCampo(input);
                }
            });
        });
    }
    
    // Mensaje creativo automático para WhatsApp
    generarMensajeWhatsApp() {
        const saludos = ["¡Hola!", "Buenos días", "Buenas tardes", "¡Hola!"];
        const saludo = saludos[new Date().getHours() % 4];
        
        return `${saludo} Me gustaria recibir asesoría personalizada. 


¿Podrían ayudarme con?
Cortinas y Persianas
Telas y Accesorios 
Cotización o Toma de Medidas
Asesoría en Decoración

¡Quedo atento/a a su respuesta!`;
    }
    
    openWhatsApp() {
        const mensaje = this.generarMensajeWhatsApp();
        const telefono = "3229155349";
        const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
        window.open(url, '_blank');
    }
    
    setupMotivoChange() {
        this.motivoSelect.addEventListener('change', (e) => {
            this.actualizarPlaceholderComentario(e.target.value);
        });
    }
    
    actualizarPlaceholderComentario(motivo) {
        const placeholders = {
            'consulta': 'Cuéntanos qué necesitas saber...',
            'cotizacion': 'Describe lo que necesitas cotizar (medidas, tipo de tela, etc.)...',
            'garantia': 'Explícanos el problema que tienes con el producto...',
            'medidas': 'Indícanos la dirección y tipo de espacio donde necesitas la toma de medidas...',
            'otro': 'Explícanos en qué podemos ayudarte...'
        };
        
        this.comentarioTextarea.placeholder = placeholders[motivo] || 'Cuéntanos en qué podemos ayudarte...';
    }
    
    setupFormValidation() {
        this.contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Marcar que se intentó enviar
            this.formSubmitted = true;
            
            // Validar todos los campos antes de enviar
            if (this.validarFormulario()) {
                this.enviarFormulario();
            } else {
                // Mostrar mensaje de error general si hay campos inválidos
                this.mostrarMensajeErrorGeneral();
            }
        });
    }
    
    validarCampo(campo) {
        const valor = campo.value.trim();
        let esValido = true;
        let mensajeError = '';
        
        // Verificar si es requerido y está vacío
        if (campo.required && !valor) {
            esValido = false;
            mensajeError = 'Este campo es obligatorio';
        }
        
        // Validaciones específicas solo si tiene valor
        if (valor && !esValido === false) {
            switch(campo.type) {
                case 'email':
                    if (!this.validarEmail(valor)) {
                        esValido = false;
                        mensajeError = 'Por favor ingresa un email válido (ejemplo@correo.com)';
                    }
                    break;
                case 'tel':
                    if (!this.validarTelefono(valor)) {
                        esValido = false;
                        mensajeError = 'Por favor ingresa un teléfono válido';
                    }
                    break;
            }
        }
        
        // Para select requerido
        if (campo.tagName === 'SELECT' && campo.required && (!valor || valor === '')) {
            esValido = false;
            mensajeError = 'Por favor selecciona una opción';
        }
        
        this.mostrarError(campo, esValido, mensajeError);
        return esValido;
    }
    
    validarFormulario() {
        const campos = this.contactForm.querySelectorAll('input[required], select[required], textarea[required]');
        let esValido = true;
        
        campos.forEach(campo => {
            if (!this.validarCampo(campo)) {
                esValido = false;
            }
        });
        
        return esValido;
    }
    
    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    
    validarTelefono(telefono) {
        const regex = /^[\+]?[0-9\s\-\(\)]{7,15}$/;
        return regex.test(telefono);
    }
    
    mostrarError(campo, esValido, mensaje) {
        // Limpiar error anterior
        const errorAnterior = campo.parentNode.querySelector('.error-message');
        if (errorAnterior) {
            errorAnterior.remove();
        }
        
        // Solo cambiar borde si el campo ha sido tocado o si se intentó enviar
        if (this.formSubmitted || campo.getAttribute('data-touched') === 'true') {
            campo.style.borderColor = esValido ? '#00C851' : '#ff4444';
        } else {
            // Si no ha sido tocado ni enviado, mantener borde normal
            campo.style.borderColor = '';
        }
        
        if (!esValido && (this.formSubmitted || campo.getAttribute('data-touched') === 'true')) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.style.color = '#ff4444';
            errorDiv.style.fontSize = '0.8rem';
            errorDiv.style.marginTop = '0.3rem';
            errorDiv.textContent = mensaje;
            campo.parentNode.appendChild(errorDiv);
        }
    }
    
    mostrarMensajeErrorGeneral() {
        // Verificar si ya existe un mensaje de error general
        let errorGeneral = document.querySelector('.error-general');
        if (errorGeneral) {
            errorGeneral.remove();
        }
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-general';
        errorDiv.style.cssText = `
            background: #f8d7da;
            color: #721c24;
            padding: 1rem;
            border-radius: 8px;
            margin: 1rem 0;
            text-align: center;
            border: 1px solid #f5c6cb;
        `;
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <strong>Por favor completa todos los campos obligatorios correctamente</strong>
            <p>Revisa los campos marcados en rojo y vuelve a intentarlo.</p>
        `;
        
        // Insertar antes del formulario
        this.contactForm.parentNode.insertBefore(errorDiv, this.contactForm);
        
        // Remover después de 5 segundos
        setTimeout(() => {
            if (errorDiv) errorDiv.remove();
        }, 5000);
    }
    
    enviarFormulario() {
        const formData = new FormData(this.contactForm);
        const datos = Object.fromEntries(formData);
        
        const mensaje = `📋 *Nueva Solicitud - DILANTEX*
        
*Nombre:* ${datos.nombre}
*Ciudad:* ${datos.ciudad}
*Dirección:* ${datos.direccion || 'No proporcionada'}
*Email:* ${datos.email}
*Teléfono:* ${datos.telefono}
*Motivo:* ${datos.motivo}

*Mensaje:*
${datos.comentario}

_Enviado desde la web_`;    
        
        const telefono = "3229155349";
        const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
        window.open(url, '_blank');
        
        // Mostrar mensaje de éxito
        this.mostrarMensajeExito();
        
        // Limpiar formulario después de enviar
        this.contactForm.reset();
        
        // Resetear estado de validación
        this.formSubmitted = false;
        
        // Resetear atributos data-touched
        const inputs = this.contactForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.removeAttribute('data-touched');
            input.style.borderColor = '';
        });
    }
    
    mostrarMensajeExito() {
        // Verificar si ya existe un mensaje de éxito
        let mensajeExito = document.querySelector('.mensaje-exito');
        if (mensajeExito) {
            mensajeExito.remove();
        }
        
        mensajeExito = document.createElement('div');
        mensajeExito.className = 'mensaje-exito';
        mensajeExito.style.cssText = `
            background: #d4edda;
            color: #155724;
            padding: 1rem;
            border-radius: 8px;
            margin: 1rem 0;
            text-align: center;
            border: 1px solid #c3e6cb;
        `;
        mensajeExito.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <strong>¡Mensaje enviado con éxito!</strong>
            <p>Te contactaremos pronto. Mientras tanto, ¿quieres chatear por WhatsApp para una respuesta más rápida?</p>
            <button onclick="contactoManager.openWhatsApp()" style="
                background: #25D366;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 20px;
                margin-top: 0.5rem;
                cursor: pointer;
            ">
                <i class="fab fa-whatsapp"></i> Chatear ahora
            </button>
        `;
        
        // Insertar antes del formulario
        this.contactForm.parentNode.insertBefore(mensajeExito, this.contactForm);
        
        // Remover después de 8 segundos
        setTimeout(() => {
            if (mensajeExito) mensajeExito.remove();
        }, 8000);
    }
}

// Initialize when DOM is loaded
let contactoManager;
document.addEventListener('DOMContentLoaded', () => {
    contactoManager = new ContactoManager();
});