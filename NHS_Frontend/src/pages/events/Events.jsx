import { listComments } from '../../api/public.js';
import { PageHeader } from '../../components/page.jsx';
import { useAsync, useTitle } from '../../lib/hooks.js';
import Comments from './Comments.jsx';

/** /events: all comments, with a button to write one. (Upcoming events show on the home page.) */
export default function Events() {
  useTitle('Events');
  const comments = useAsync(listComments, []);
  return (
    <>
      <PageHeader crumbs={[[null, 'Events']]} />
      <section className="section events-page">
        <div className="wrap">
          {comments.data && <Comments list={comments.data} write />}
        </div>
      </section>
    </>
  );
}
