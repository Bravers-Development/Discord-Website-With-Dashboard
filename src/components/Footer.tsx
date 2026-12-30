
import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Handshake, Shield } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-branding-dark border-t border-branding-red/10 py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <img 
                src="/bravers-logo-circle.png"
                alt="Bravers red logo"
                className="h-5 w-5 object-contain"
              />
              <h3 className="text-lg font-bold text-gradient-red">Bravers</h3>
            </div>
            <p className="text-gray-400 text-sm mb-3">
              A multipurpose Discord bot that offers security, moderation, giveaways and welcome features.
            </p>
          </div>
          
          <div>
            <h4 className="text-base font-semibold mb-3 text-white">Links</h4>
            <ul className="space-y-1.5 text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-branding-red transition-colors">Home</Link></li>
              <li><Link to="/docs" className="text-gray-400 hover:text-branding-red transition-colors">Documentation</Link></li>
              <li><Link to="/features" className="text-gray-400 hover:text-branding-red transition-colors">Features</Link></li>
              <li><Link to="/news" className="text-gray-400 hover:text-branding-red transition-colors">News &amp; Updates</Link></li>
              <li><Link to="/partnership" className="text-gray-400 hover:text-branding-red transition-colors">Hosting</Link></li>
              <li><Link to="/policy" className="text-gray-400 hover:text-branding-red transition-colors">Policy</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-base font-semibold mb-3 text-white">Features</h4>
            <ul className="space-y-1.5 text-sm">
              <li><Link to="/features#security" className="text-gray-400 hover:text-branding-purple transition-colors">Security</Link></li>
              <li><Link to="/features#automod" className="text-gray-400 hover:text-branding-purple transition-colors">Automod</Link></li>
              <li><Link to="/features#giveaway" className="text-gray-400 hover:text-branding-purple transition-colors">Giveaway</Link></li>
              <li><Link to="/features#welcome" className="text-gray-400 hover:text-branding-purple transition-colors">Welcome Greet</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-base font-semibold mb-3 text-white">Contact</h4>
            <p className="text-gray-400 text-sm mb-2">Need help with Bravers Bot?</p>
            <a href="mailto:contact@braversbot.xyz" className="text-branding-red hover:underline text-sm">
              contact@braversbot.xyz
            </a>
            <p className="mt-3 text-gray-400 text-sm">
              Join our
              <a href="https://discord.gg/GcPyHcG6xE" target="_blank" rel="noopener noreferrer" className="text-branding-purple hover:underline ml-1">
                support server
              </a>
            </p>
          </div>
        </div>
        
        <div className="mt-6 md:mt-8 border-t border-branding-red/10 pt-4 text-center">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} Bravers Development. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
