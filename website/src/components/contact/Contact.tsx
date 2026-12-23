import { Link, useNavigate } from "react-router-dom";
import Contacts from "../../assets/videos/Contact.mp4";

const badges = ["ABN verification required", "No setup fees", "Cancel anytime"];

const Contact = () => {
  const navigate = useNavigate();
  return (
    <div className="mx-auto w-full max-w-[1920px] mt-10 px-4 md:px-8 font-helvetica">
      <div className="w-full bg-linen-tint rounded-[2rem] lg:px-8 p-4 flex flex-col-reverse lg:flex-row items-center justify-between gap-10">
        <div className="lg:w-[50%] w-full">
          <div className=" flex flex-wrap justify-center md:justify-start  gap-3 mb-8">
            {badges.map((badge) => (
              <span
                key={badge}
                className="bg-white rounded-full px-4 py-2 text-[0.75rem] text-charcoal-brown"
              >
                {badge}
              </span>
            ))}
          </div>

          <h2 className="text-charcoal-brown text-[1.875rem] lg:text-[3.625rem] text-center md:text-start leading-tight font-medium">
            Ready to Grow Your
            <br />
            Business on Briksy?
          </h2>

          <p className="text-bark-muted text-[1rem] text-center md:text-start mt-5 max-w-lg">
            Join 340+ verified builders, brokers, and trades. List your services, manage enquiries, and grow your business all in one platform.
          </p>

          <div className="flex flex-col md:flex-row items-center gap-4 mt-5">
            <button onClick={() => navigate("/register")} className=" group py-3 px-2  w-full md:w-auto text-center bg-primary-brown text-white rounded-xl text-[0.875rem] font-medium cursor-pointer">
              <p>Get Started Today</p>
            </button>

            <Link
              to="/subs"
              className=" border w-full md:w-auto py-3 px-2 group border-primary-brown text-center text-primary-brown rounded-xl text-[0.875rem] font-medium bg-white"
            >
              <p>Talk to Our Team</p>
            </Link>
          </div>
        </div>

        <div className="lg:w-[40%] bg-gray-400 justify-center">
          <video
            preload="none"
            src={Contacts}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
