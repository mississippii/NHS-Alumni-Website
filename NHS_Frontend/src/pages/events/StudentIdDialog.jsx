import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAlumnus } from '../../api/public.js';
import { Icon } from '../../components/Icon.jsx';
import { currentId } from '../../lib/format.js';

/** "Your Student ID" popup for replies and comments: one field, help folded away. Checks the ID belongs to someone. */
export default function StudentIdDialog({ onDone, onClose, note = 'Your reply shows with your name and photo.' }) {
  const ref = useRef(null);
  const [sid, setSid] = useState('');
  const [state, setState] = useState(null); // null | 'busy' | error text
  useEffect(() => { ref.current.showModal(); }, []);
  const submit = async e => {
    e.preventDefault();
    setState('busy');
    try {
      const p = await getAlumnus(currentId(+sid));
      if (!p || !p.name || p.memorial) return setState('No student with that Student ID.');
      onDone({ id: p.id, name: p.name });
    } catch (err) {
      setState(err.message);
    }
  };
  return (
    <dialog ref={ref} className="pin-dialog sheet-min" onClose={onClose} aria-labelledby="sid-title">
      <form onSubmit={submit}>
        <div className="sheet-min-head">
          <h2 id="sid-title">Your Student ID</h2>
          <button type="button" className="sheet-min-x" aria-label="Close" onClick={() => ref.current.close()}><Icon name="x" /></button>
        </div>
        <p className="sheet-min-sub">{note}</p>
        <input className="input num" required autoFocus inputMode="numeric" pattern="\d{7,9}" maxLength={9} autoComplete="off"
          placeholder="e.g. 201403005" aria-label="Student ID" value={sid} onChange={e => { setSid(e.target.value.replace(/\D/g, '')); setState(null); }} />
        <details className="sheet-min-help">
          <summary>Where do I find it?</summary>
          <p>On your profile, under your name. Don’t know your profile? <Link className="link" to="/alumni">Search your name</Link>.</p>
        </details>
        {state && state !== 'busy' && <p className="err" role="alert">{state}</p>}
        <button className="btn btn-primary" type="submit" disabled={state === 'busy' || sid.length < 7}>{state === 'busy' ? 'Checking…' : 'Continue'}</button>
      </form>
    </dialog>
  );
}
