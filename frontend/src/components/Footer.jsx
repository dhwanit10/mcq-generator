import React from 'react';
import { Heart } from 'lucide-react';
import { GithubIcon, InstagramIcon, LinkedinIcon, XIcon } from './BrandIcons';
import { SOCIAL_LINKS } from '../constants';

const socials = [
  { key: 'github', label: 'GitHub', Icon: GithubIcon },
  { key: 'linkedin', label: 'LinkedIn', Icon: LinkedinIcon },
  { key: 'x', label: 'X', Icon: XIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div className="made-with">
            <span>Crafted with</span>
            <span className="heart"><Heart size={13} fill="currentColor" aria-hidden="true" /></span>
            <span>by <strong>Dhwanit Patel</strong></span>
          </div>
        </div>

        <div className="socials" aria-label="Social links">
          {socials.map(({ key, label, Icon }) => {
            const href = SOCIAL_LINKS[key] || '#';
            const pending = href === '#';
            return (
              <a
                key={key}
                className="social-link"
                href={href}
                target={pending ? undefined : '_blank'}
                rel={pending ? undefined : 'noreferrer'}
                aria-label={pending ? `${label} — add your URL in constants.js` : label}
                title={pending ? `Add your ${label} URL in constants.js` : label}
              >
                <Icon size={16} />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
