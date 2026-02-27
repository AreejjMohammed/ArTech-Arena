import Link from 'next/link';
import { FaRocket, FaGithub, FaTwitter, FaInstagram } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-cosmos-darker border-t border-cosmos-glow/20 py-12 px-4">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <FaRocket className="text-cosmos-glow" />
              <span className="font-bold text-lg">ArTech Arena</span>
            </div>
            <p className="text-gray-400 text-sm">
              Empowering young artists to discover, create, and shine in the digital cosmos.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Explore</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/gallery" className="hover:text-white transition">Gallery</Link></li>
              <li><Link href="/missions" className="hover:text-white transition">Missions</Link></li>
              <li><Link href="/submit" className="hover:text-white transition">Submit Artwork</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Community</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link href="/guidelines" className="hover:text-white transition">Guidelines</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">FAQ</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaGithub size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaTwitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaInstagram size={20} />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-cosmos-glow/20 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>© 2024 ArTech Arena - Creative Cosmos. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}