import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { logActivity } from '../services/activityLog';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { getPageOverride, sectionsToText, setPageOverride, textToSections, type Sections } from '../services/siteSettings';
import NotFound from './NotFound';

/** Replace with your real address. */
const CONTACT_EMAIL = 'support@example.com';

interface Page { title: string; sections: Sections }

const PAGES: Record<string, Page> = {
  about: {
    title: 'About Reel List',
    sections: [
      ['What it is', 'Reel List is a personal film tracker. Keep what you want to watch, what you are watching and what you have finished in one place.'],
      ['What you can do', 'Browse films, add your own, rate them out of 10, keep private notes, filter by category and leave comments. You can edit or delete the films you added, and the admin can manage every film.'],
      ['Why it exists', 'It was built as a coursework project and is not a commercial service. It does not stream films.'],
    ],
  },
  help: {
    title: 'Help',
    sections: [
      ['How do I create an account?', 'Open Sign in, choose Sign up, then enter a username and email. Your password needs at least 8 characters, a capital letter, a number and a special character.'],
      ['How do I add a film?', 'Sign in, choose Add movie and fill in the details. You can edit or delete only the films you added. The admin can manage every film.'],
      ['How do I comment?', 'Open a film, write under Reviews, add stars if you like and tick the spoiler box if needed.'],
      ['Why was I signed out?', 'Sign-ins end after 30 minutes or when you close the tab. Sign in again to continue.'],
      ['Why did my film changes disappear?', 'Films you add, accounts and comments stay in this browser. Changes to the starter films are not saved after the page is refreshed.'],
      ['Why is a poster missing?', 'Posters come from Wikipedia. If none is found, a plain colour is shown.'],
    ],
  },
  contact: {
    title: 'Contact us',
    sections: [
      ['Email', `Write to ${CONTACT_EMAIL}.`],
      ['Reporting a problem', 'Say what you were doing, what you expected, what happened and which browser you used. Never send your password.'],
    ],
  },
  privacy: {
    title: 'Privacy notice',
    sections: [
      ['What is stored', 'Your username, email, a salted hash of your password, and your comments are saved in this browser’s local storage.'],
      ['Who can see it', 'Password accounts and comments are not uploaded. Anyone using this browser may be able to see it.'],
      ['Other services', 'Posters are requested from Wikipedia, which receives your IP address and the film title as part of the request.'],
      ['Deleting your data', 'Clear this site’s data in your browser settings to remove your account and comments. You can also delete your own comments on a film page.'],
    ],
  },
  terms: {
    title: 'Terms of use',
    sections: [
      ['Demo service', 'Reel List is provided for learning, as it is, with no guarantee that it will stay available or keep your data.'],
      ['Your account', 'Do not reuse a password from another service or enter sensitive information. You are responsible for activity under your account.'],
      ['Comments', 'Be respectful. Do not post abuse, unlawful content or other people’s personal details, and mark spoilers.'],
      ['Film content', 'Film titles and posters belong to their respective owners.'],
    ],
  },
};

export default function Info() {
  const name = useParams().page ?? '';
  return <InfoPage key={name} name={name} />;
}

function InfoPage({ name }: { name: string }) {
  const base = PAGES[name];
  const isAdmin = useIsAdmin();
  const [override, setOverride] = useState(() => getPageOverride(name));
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  if (!base) return <NotFound />;
  const sections = override ?? base.sections;

  function save() {
    const next = textToSections(text);
    setPageOverride(name, next);
    logActivity('admin', 'edited page', base.title);
    setOverride(next);
    setEditing(false);
  }

  function reset() {
    setPageOverride(name, null);
    logActivity('admin', 'restored page', base.title);
    setOverride(null);
    setEditing(false);
  }

  return (
    <div className="page narrow">
      <h1>{base.title}</h1>
      {isAdmin && !editing && (
        <button type="button" className="btn btn-small" onClick={() => { setText(sectionsToText(sections)); setEditing(true); }}>Edit this page</button>
      )}
      {editing ? (
        <div className="form">
          <label htmlFor="page-text">Start each section with “## Heading”, then write its text.</label>
          <textarea id="page-text" rows={16} value={text} onChange={(e) => setText(e.target.value)} />
          <div>
            <button type="button" className="btn btn-primary" onClick={save}>Save page</button>{' '}
            <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>{' '}
            <button type="button" className="btn btn-danger" onClick={reset}>Restore original</button>
          </div>
        </div>
      ) : (
        sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))
      )}
    </div>
  );
}
