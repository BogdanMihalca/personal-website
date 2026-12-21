export interface BaseFormState {
    errors?: {
        _form?: string[];
        [key: string]: string[] | undefined;
    };
    success: boolean; // Always defined as boolean, not boolean | undefined
    message: string;
}

export interface TagFormState extends BaseFormState {
    errors?: {
        _form?: string[];
        name?: string[];
        slug?: string[];
    };
}

/** A post's own search and sharing texts */
export interface SEOData {
  metaTitle?: string;
  metaDesc?: string;
  ogTitle?: string;
  ogDesc?: string;
  ogImage?: string;
  keywords?: string;
  canonicalUrl?: string;
}
