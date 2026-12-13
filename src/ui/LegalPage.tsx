import React from 'react';

type Props = { kind: 'privacy' | 'terms' };

export default function LegalPage({ kind }: Props) {
  const privacy = kind === 'privacy';
  return <div className="legal">
    <header><a className="brand" href="/">NOVA</a><span className="header-note">SPATIAL MEDIA PLAYER</span></header>
    <main>
      <small>LEGAL INFORMATION</small>
      <h1>{privacy ? 'Privacy Policy' : 'Terms and Conditions'}</h1>
      <p className="legal-intro">{privacy ? 'This page explains how the current NOVA web player handles information.' : 'These terms describe the basic conditions for using the current NOVA web player.'}</p>
      <div className="draft-note"><strong>Pre-launch draft:</strong> The operator name, contact address and effective date must be completed and reviewed before public launch. This page is not legal advice.</div>
      {privacy ? <>
        <h2>1. Who operates NOVA</h2><p>NOVA is operated by [Operator name]. For privacy questions, contact [Privacy contact email]. Replace these placeholders before launch.</p>
        <h2>2. Media files</h2><p>In the current web build, you choose media files from your device and playback is handled in your browser. The web player code does not upload those selected media files to a NOVA media server.</p>
        <h2>3. Information collected by this app</h2><p>The current web player does not provide user accounts, cloud media storage, advertising profiles or an in-app analytics system. This statement describes the current application code, not information that may be processed independently by the website host, your browser or your device.</p>
        <h2>4. Permissions and device features</h2><p>If you enable motion controls, the browser may ask for device-orientation permission. You can decline permission and continue using pointer or touch interaction where available.</p>
        <h2>5. Retention and deletion</h2><p>Selected media remains under your device and browser session control. Closing the page or clearing browser data may end access to the selected files. NOVA does not currently provide a cloud account or a server-side media library.</p>
        <h2>6. Changes and contact</h2><p>This policy may be updated as features change. Effective date: [Effective date]. Contact: [Privacy contact email].</p>
      </> : <>
        <h2>1. Operator</h2><p>NOVA is provided by [Operator name]. Contact: [Contact email]. Complete these details before launch.</p>
        <h2>2. Use of the player</h2><p>You are responsible for ensuring that you have the right to access and play media you select. Do not use NOVA to violate another person's rights or applicable law.</p>
        <h2>3. Local playback and compatibility</h2><p>The current web player uses browser playback capabilities. Supported formats and playback quality depend on your browser, operating system and device. No universal codec or playback guarantee is made.</p>
        <h2>4. Availability and changes</h2><p>The application is experimental and may change, become temporarily unavailable or contain defects. Keep your own copies of important media files. NOVA does not replace a backup system.</p>
        <h2>5. Intellectual property</h2><p>The NOVA application and its original interface materials are provided by their respective rights holders. You retain responsibility for the media you select and play.</p>
        <h2>6. Disclaimer</h2><p>To the extent permitted by applicable law, the application is provided on an as-available basis without a promise that every file, device or browser will be supported.</p>
        <h2>7. Updates and contact</h2><p>These terms may be revised as the product changes. Effective date: [Effective date]. Contact: [Contact email].</p>
      </>}
      <p><a href="/">Return to NOVA</a></p>
    </main>
  </div>;
}
