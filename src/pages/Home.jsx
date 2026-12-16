import Hero from '../components/home/Hero';
import { Categories, About, PetPicker, Popular, Journal } from '../components/home/Sections';

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <About />
      <PetPicker />
      <Popular />
      <Journal />
    </>
  );
}
