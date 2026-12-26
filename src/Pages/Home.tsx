import { useRef } from "react";
import Seo from "../components/Seo";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import AdSlot from "../components/ui/AdSlot";
import Hero from "../components/landing/Hero";
import Steps from "../components/landing/Steps";
import VillaNovaBand from "../components/landing/VillaNovaBand";
import Slides from "../components/landing/Slides";
import Featured from "../components/landing/Featured";
import { NewlyListed } from "../components/landing/Listings";
import { Market, Shortlets } from "../components/landing/Living";
import Tours from "../components/landing/Tours";
import { Agents, Logbook, Partners } from "../components/landing/People";
import AppDownload from "../components/landing/AppDownload";
import { useHeadingLines } from "../components/landing/useHeadingLines";
import "../components/landing/home.css";

const Home = () => {
  const main = useRef<HTMLElement>(null);
  useHeadingLines(main);

  return (
    <div className="home">
      <Seo
        title="PropertyLoop - Find a Home, Make It Yours"
        titleSuffix=""
        description="Find verified homes to buy, rent or book as a shortlet, then shop furniture, lighting and building materials from trusted Nigerian stores on PropertyLoop."
        path="/"
        keywords="real estate Nigeria, property Lagos, buy property Nigeria, rent Lagos, shortlet Nigeria, verified agents, home furniture marketplace, building materials Nigeria"
      />
      <Navbar />

      <main ref={main}>
        <Hero />
        <Steps />
        <VillaNovaBand />
        <Slides />
        <Featured />
        <NewlyListed />
        <div className="wrap home-ad">
          <AdSlot placement="HOME_BANNER" className="rounded-none!" />
        </div>
        <Shortlets />
        <Market />
        <Tours />
        <Agents />
        <Logbook />
        <Partners />
        <AppDownload />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
