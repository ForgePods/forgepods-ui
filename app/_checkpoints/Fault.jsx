import Checkpoint from './Checkpoint';

export default function Fault({onRetry}){
  return <Checkpoint scene="repair" title="Signal interrupted" description="Pip lost the connection to this room. Try opening it again.">
    <div className="cp-actions"><button onClick={onRetry}>Try again</button><a href="/dashboard">Return to yard</a><a href="/lobby">Lobby</a></div>
  </Checkpoint>;
}
