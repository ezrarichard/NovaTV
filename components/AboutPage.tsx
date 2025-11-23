import React from 'react';
import { Shield, HelpCircle, Lock, Info, Github, Globe } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="pt-4 pb-20 px-4 md:px-16 max-w-5xl mx-auto animate-fade-in text-gray-300">
      <div className="flex flex-col md:flex-row md:items-end gap-4 mb-10 border-b border-white/10 pb-6">
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
          About <span className="text-nova-red">NovaTV</span>
        </h1>
        <p className="text-lg text-gray-400 pb-1">The open-source streaming platform.</p>
      </div>
      
      {/* Disclaimer Card */}
      <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-xl p-6 md:p-8 mb-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-nova-red/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        
        <div className="flex items-center gap-3 mb-6 text-nova-red relative z-10">
          <Shield size={32} />
          <h2 className="text-2xl font-bold text-white">Legal Disclaimer</h2>
        </div>
        
        <div className="space-y-4 text-sm md:text-base relative z-10">
          <p>
            NovaTV is an open-source web application designed solely as a user interface for publicly available media streams.
          </p>
          <div className="bg-black/30 p-4 rounded-lg border border-white/5">
            <p className="font-bold text-white mb-2">Important Notice:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-300">
              <li>NovaTV <span className="text-white font-medium">does not host, provide, or upload</span> any media content.</li>
              <li>All content is sourced dynamically from the <a href="https://github.com/iptv-org/iptv" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">IPTV-org <Github size={12}/></a> community repository.</li>
              <li>We assume no responsibility for the accuracy, legality, or copyright compliance of any external streams linked within this application.</li>
              <li>Each stream is believed to be offered by its rightful owner and is publicly accessible on the web.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3 mb-8">
          <HelpCircle size={28} className="text-blue-500" />
          Frequently Asked Questions
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <FaqItem 
            question="How to watch free live TV on NovaTV?" 
            answer="It's super simple: browse categories in the left sidebar or use the search bar. NovaTV makes it easy to find active, high-quality streams from all around the world." 
          />
          <FaqItem 
            question="Is NovaTV free to use?" 
            answer="Absolutely! There's no cost or subscription—just click on a channel and start watching." 
          />
          <FaqItem 
            question="What is IPTV?" 
            answer="IPTV (Internet Protocol Television) means watching TV content over the internet instead of through cable or satellite. We aggregate free, publicly available IPTV streams." 
          />
          <FaqItem 
            question="How do you select TV channels?" 
            answer="Our channel listings come straight from the dedicated IPTV-org community on GitHub. We don't add or maintain channels ourselves, but rely on their fantastic directory." 
          />
           <FaqItem 
            question="Is watching TV on NovaTV legal?" 
            answer="Yes. We only share links to publicly available streams and don't host any video ourselves. If a channel's configuration doesn't allow external streaming, we don't list it." 
          />
          <FaqItem 
            question="Are there geographic restrictions?" 
            answer="Yes, some channels are licensed for specific regions and might not load if you are outside that region. Use the country tags to find channels relevant to you." 
          />
        </div>
      </div>

      {/* Privacy Section */}
       <div className="bg-black/40 border-t-4 border-nova-red rounded-lg p-8">
          <div className="flex items-center gap-3 mb-4">
             <Lock size={24} className="text-gray-300" />
             <h2 className="text-2xl font-bold text-white">Privacy Policy</h2>
          </div>
          <p className="leading-relaxed mb-4">
            Your privacy is our priority. NovaTV does not collect, store, or share personal data, and we don't use third-party tracking cookies. 
            The Favorites list and settings are stored locally on your device (`localStorage`).
          </p>
          <p>
             You can watch live TV freely, knowing your info stays yours.
          </p>
       </div>
       
       <div className="mt-12 text-center text-sm text-gray-500">
          <p>NovaTV Open Source Project &copy; {new Date().getFullYear()}</p>
       </div>
    </div>
  );
};

const FaqItem: React.FC<{question: string, answer: string}> = ({question, answer}) => (
  <div className="bg-white/5 hover:bg-white/10 p-6 rounded-lg transition border border-transparent hover:border-white/10 group">
     <h3 className="text-lg font-bold text-white mb-2 group-hover:text-nova-red transition-colors">{question}</h3>
     <p className="text-sm text-gray-400 leading-relaxed">{answer}</p>
  </div>
);

export default AboutPage;