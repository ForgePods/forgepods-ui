export const metadata = {title: 'Support · ForgePods'};
export default function Support() {
  return <>
    <h1>Support</h1>
    <p>Email <a href="mailto:forgepods@gmail.com">forgepods@gmail.com</a> with the Forge name, what happened and the approximate time. Never include passwords, verification links, private keys or access tokens.</p>
    <h2>Can’t sign in?</h2>
    <p>Check your spam folder, <a href="/verify-email">request a verification link</a> or <a href="/forgot-password">reset your password</a>. Use the latest link within 20 minutes.</p>
    <h2>Workspace stuck or files missing?</h2>
    <p>Check the desk in your <a href="/dashboard">dashboard</a>. If saving fails, leave the Forge in place while we retry. If files are missing, avoid further edits and contact us before deleting anything.</p>
    <h2>Preview won’t open?</h2>
    <p>Start your app on port 3000 in the workspace. For the Node.js starter, run <code>npm start</code> in the terminal, then open Live preview.</p>
  </>;
}
