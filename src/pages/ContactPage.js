import React, { useState } from 'react';

const contactEmail = 'mhmdkanbar42@gmail.com';

function ContactPage() {
  const [contact, setContact] = useState({ name: '', email: '', message: '' });

  const submitContact = (event) => {
    event.preventDefault();
    const subject = `HealthTrack feedback from ${contact.name}`;
    const body = [
      `Name: ${contact.name}`,
      `Reply email: ${contact.email}`,
      '',
      'Message:',
      contact.message,
    ].join('\n');

    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="page-view">
      <div className="page-intro">
        <div className="page-intro-title">
          <h1>Get in touch.</h1>
        </div>
        <p className="subheading">Send us your feedback.</p>
      </div>

      <div className="panel contact-panel">
        <div className="contact-intro">
          <div className="metric-icon mint" aria-hidden="true">✉</div>
          <p className="eyebrow">A NOTE TO THE TEAM</p>
          <h2>Every good idea starts with a conversation.</h2>
          <p>Your email app will open with your message ready to send.</p>
        </div>

        <form className="stacked-form" onSubmit={submitContact}>
          <label>
            Full name
            <input
              required
              value={contact.name}
              onChange={(event) => setContact({ ...contact, name: event.target.value })}
              placeholder="Your name"
            />
          </label>
          <label>
            Email address
            <input
              required
              type="email"
              value={contact.email}
              onChange={(event) => setContact({ ...contact, email: event.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Message
            <textarea
              required
              rows="4"
              value={contact.message}
              onChange={(event) => setContact({ ...contact, message: event.target.value })}
              placeholder="What's on your mind?"
            />
          </label>
          <button type="submit" className="button button-primary">Open email app</button>
        </form>
      </div>
    </div>
  );
}

export default ContactPage;
