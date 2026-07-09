import { useEffect, useState } from 'react';
import { fetchClasses, fetchProperties } from '../api/client';
import type { OntologyClass, OntologyProperty } from '../types';

export function useOntology() {
  const [classes, setClasses] = useState<OntologyClass[]>([]);
  const [properties, setProperties] = useState<OntologyProperty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchClasses(), fetchProperties()])
      .then(([c, p]) => {
        setClasses(c);
        setProperties(p);
      })
      .finally(() => setLoading(false));
  }, []);

  return { classes, properties, loading };
}
