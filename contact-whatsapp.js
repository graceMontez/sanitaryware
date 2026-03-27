const CONTACT_WHATSAPP_NUMBER = '233540450592';

function buildWhatsAppMessage(formData) {
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const subject = (formData.get('subject') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    return [
        'Hello GRACETECH SANITARY,',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        `Message: ${message}`
    ].join('\n');
}

document.addEventListener('DOMContentLoaded', () => {
    const contactForms = document.querySelectorAll('.contact-form');

    contactForms.forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const formData = new FormData(form);
            const whatsappText = encodeURIComponent(buildWhatsAppMessage(formData));
            const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${whatsappText}`;

            window.open(whatsappUrl, '_blank', 'noopener');
            form.reset();
        });
    });
});
