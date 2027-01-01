import React from 'react';
import { Link } from 'react-router-dom';
import './bookNameLink.css';

// A name printed in the book is a door to that person's record.
//
// Every Fellow named on a page of the book opens their own profile, so a reader can
// walk from one record to the next without going back through the directory. A name
// with nothing behind it — a slot that holds no nominee id — prints as plain type, so
// the page never promises a door that is not there.
//
// The press is stopped here rather than on the page: a name is pressed to go to a
// person, and nothing behind the page should read that press as its own.
export default function BookNameLink({ id, children, className = '', style = undefined }) {
  if (!id) {
    return (
      <span className={className} style={style}>
        {children}
      </span>
    );
  }

  return (
    <Link
      to={`/profiles/${id}`}
      className={['pb-name-link', className].filter(Boolean).join(' ')}
      style={style}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </Link>
  );
}