import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { Stage } from "../components/ui/stage";

const Blog = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage title="The blog is *on its way*" body="Guides to buying, renting and looking after a home in Nigeria." />
      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
        <div className="max-w-7xl mx-auto">
          

          
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
