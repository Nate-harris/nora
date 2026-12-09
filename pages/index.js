import React, { useState } from "react";
import Error from "next/error";
import Layout from "../components/Layout/Layout";
import { Module } from "../components/Module/Module";
import Modal from "../components/modal";
import { getStaticPage } from "../lib/sanity";
import * as queries from "../lib/sanity/queries";
import { SALES_OPEN } from "../lib/sales";

const Home = ({ data }) => {
  const [announcementOpen, setAnnouncementOpen] = useState(!SALES_OPEN);
  const { site, page } = data;
  const hero = page?.modules?.find((module) => module?._type === "hero");

  if (!page) {
    return (
      <Error
        title={`"Home Page" is not set in Sanity, or the page data is missing`}
        statusCode="Data Error"
      />
    );
  }

  return (
    <>
      <Layout site={site} page={page}>
        {hero && <Module index={0} data={hero} />}
      </Layout>

      <Modal
        isOpen={announcementOpen}
        onClose={() => setAnnouncementOpen(false)}
      >
        <div className="max-w-xl flex flex-col items-center">
          <h2>We are currently sold out for the rest of the year.</h2>
          <p className="text-18 sm:text-22 italic">Thank you!</p>
          <button
            className="btn is-white modal--toggle"
            onClick={() => setAnnouncementOpen(false)}
          >
            Close
          </button>
        </div>
      </Modal>
    </>
  );
};

export async function getStaticProps({ preview, previewData }) {
  const pageData = await getStaticPage(
    `
    *[_type == "page" && _id == "ba4f2e1a-6f32-4186-82a4-7c6ea6a7bbcd"][0]{
      "id": _id,
      hasTransparentHeader,
      "isHome": _id == ${queries.homeID},
      modules[]{
        defined(_ref) => { ...@->content[0] {
          ${queries.modules}
        }},
        !defined(_ref) => {
          ${queries.modules},
        }
      },
      title,
      seo
    }
  `,
    {
      active: preview,
      token: previewData?.token,
    }
  );
console.log("Fetched Home Page:", pageData);

  return {
    props: {
      data: pageData,
    },
  };
}

export default Home;
