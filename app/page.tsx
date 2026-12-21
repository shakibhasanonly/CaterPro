import HeroSection from './components/home/HeroSection';
import FeaturedPackages from './components/home/FeaturedPackages';
import HowItWorks from './components/home/HowItWorks';
import PopularCategories from './components/home/PopularCategories';
import WhyChooseUs from './components/home/WhyChooseUs';
import Testimonials from './components/home/Testimonials';
import PartnerCTA from './components/home/PartnerCTA';
import CaterProAssistant from './components/home/CaterProAssistant';

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-[#252525]">
      <HeroSection />
      <FeaturedPackages />
      <HowItWorks />
      <PopularCategories />
      <WhyChooseUs />
      <Testimonials />
      <PartnerCTA />
      <CaterProAssistant />
    </main>
  );
}
