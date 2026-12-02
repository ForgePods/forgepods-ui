import Checkpoint from './_checkpoints/Checkpoint';
export const metadata={title:'Lost trail · ForgePods'};
export default function NotFound(){
  return <Checkpoint scene="lost" title="Off the map" description="This trail ends here. Pip can guide you back to your workstations or to the lobby gates.">
    <div className="cp-actions"><a className="cp-primary" href="/dashboard">Return to yard</a><a href="/lobby">Go to lobby</a></div>
  </Checkpoint>;
}
