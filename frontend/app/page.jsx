import AuthNav from "../components/AuthNav.jsx";
import PlaceholderLinks from '../components/PlaceholderLinks.jsx';
import { Sprite, Icon } from '../components/Icons.jsx';
import Dashboard from '../components/Dashboard.jsx';
import Grass from '../components/Grass.jsx';
import Logos from '../components/Logos.jsx';
import Generator from '../components/Generator.jsx';
import Card from '../components/Card.jsx';
import { PhysicsScene, FlowScene, ChartScene } from '../components/Scenes.jsx';

const HILL = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011352_4b303e86-b02b-4b54-b032-b156a30b93df.png&w=1600&q=88';
const CLOSEUP = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011418_dc4d707b-fbde-44d3-8e67-c8d60191cc44.png&w=1800&q=88';

const Hero = () => (
  <header className="hero" id="hero">
    <nav className="nav">
      <a className="brand" href="#">
        <span className="logo"><svg viewBox="0 0 24 24"><path d="M12 2c4.5 3.2 6.5 7 6.5 11.5L12 11l-6.5 2.5C5.5 9 7.5 5.2 12 2zM11 13.5h2V22h-2z" /></svg></span>git-watch
      </a>
      <div className="links"><a href="#how">How it works</a><a href="#gen">Get your link</a><a href="#uses">Features</a><a href="#">Docs</a><a href="#">GitHub</a></div>
      <div className="right"><AuthNav /><a className="btn-w" href="#gen">Get your link</a></div>
    </nav>
    <div className="copy">
      <div><span className="badge"><span className="d"><Icon n="layers" /></span>Free for every developer</span></div>
      <h1>Know who<br />views your profile</h1>
      <p>Generate a link, paste it into your GitHub README, and see who visits, when, and from where.</p>
      <div className="cta"><a className="btn-k" href="#gen">Generate my link</a><a className="tour" href="#how">▷ See how it works</a></div>
    </div>
    <Dashboard />
    <Grass />
    <Logos />
  </header>
);

const UseCases = () => (
  <section className="uc" id="uses">
    <span className="tagp"><span className="d"><Icon n="layers" /></span>USE CASES</span>
    <div className="uh">
      <h2>Your profile,<br />with a visitor log</h2>
      <p>git-watch gives you a link for your README and shows you the traffic that comes through it.</p>
    </div>
    <div className="grid">
      <Card cls="c1" index={0} img={HILL} decos={[
        { width: '60rem', height: '60rem', borderRadius: '50%', left: '-18rem', top: '6rem' },
        { width: '30rem', height: '20rem', borderRadius: '4rem', right: '-6rem', top: '14rem' }]}>
        <PhysicsScene />
        <div className="ct"><h3>Profile Views</h3><p>Every time your README link loads, the visit is counted and logged for you.</p></div>
      </Card>
      <Card cls="c2" index={1} img={HILL} decos={[
        { width: '50rem', height: '50rem', borderRadius: '50%', right: '-12rem', top: '-20rem' },
        { width: '40rem', height: '18rem', borderRadius: '4rem', left: '8rem', top: '16rem' }]}>
        <FlowScene />
        <div className="ct"><h3>Visitor Details</h3><p>See when each visit happened, the country, the referrer and the device, so you know where your attention comes from.</p></div>
      </Card>
      <Card cls="c3" index={2} img={CLOSEUP} imgStyle={{ height: '36rem' }} decos={[
        { width: '70rem', height: '70rem', borderRadius: '50%', right: '-20rem', top: '-10rem' },
        { width: '34rem', height: '22rem', borderRadius: '4rem', left: '3rem', top: '3rem' }]}>
        <ChartScene />
        <div className="ct"><h3>Traffic Trends</h3><p>Watch views grow after you post, ship a project, or apply for a job.</p></div>
      </Card>
    </div>
  </section>
);

export default function App() {
  return (<>
    <PlaceholderLinks />
    <Sprite />
    <Hero />
    <Generator />
    <UseCases />
  </>);
}
