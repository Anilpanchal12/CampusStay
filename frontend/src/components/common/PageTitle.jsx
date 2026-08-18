import { useEffect } from 'react';

export default function PageTitle({ title }) {
  useEffect(() => {
    document.title = title ? `${title} | HostelHub` : 'HostelHub';
    return () => { document.title = 'HostelHub'; };
  }, [title]);
  return null;
}
