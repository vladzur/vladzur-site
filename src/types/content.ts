export interface ReleaseStore {
  name: string;
  url: string;
}

export interface Release {
  title: string;
  /** Ruta base de las variantes de portada, sin extensión. */
  image: string;
  stores: ReleaseStore[];
}

export interface Playlist {
  title: string;
  /** Ruta base de las variantes de portada, sin extensión. */
  image: string;
  url: string;
}
