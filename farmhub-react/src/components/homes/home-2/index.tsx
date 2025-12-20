 
import HeroHomeOne from './HeroHomeOne'
import AboutHomeTwo from './AboutHomeTwo'
import ServiceHomeTwo from './ServiceHomeTwo'
import WorkProcessHomeTwo from './WorkProcessHomeTwo'
import ProjectHomeTwo from './ProjectHomeTwo'
import TestimonialHomeTwo from './TestimonialHomeTwo'
import BrandHomeOne from '../home/BrandHomeOne'
import TeamHomeTwo from './TeamHomeTwo'
import CounterHomeOne from '../home/CounterHomeOne'
import DeviceSetupCta from './DeviceSetupCta'
import FeatureHomeTwo from './FeatureHomeTwo'
import ContactHomeTwo from './ContactHomeTwo'
import BlogHomeTwo from './BlogHomeTwo'
import SubscribeHomeTwo from './SubscribeHomeTwo'
import Wrapper from '../../../layouts/Wrapper'
import HeaderTwo from '../../../layouts/headers/HeaderTwo'
import FooterOne from '../../../layouts/footers/FooterOne'

export default function HomeTwo() {
  return (
    <Wrapper>
      <HeaderTwo />
      <HeroHomeOne />
      <AboutHomeTwo />
      <ServiceHomeTwo />
      <WorkProcessHomeTwo />
      <ProjectHomeTwo />
      <TestimonialHomeTwo />
      <BrandHomeOne style_2={true} />
      <TeamHomeTwo />
      <CounterHomeOne style_2={true} />
      <DeviceSetupCta />
      <FeatureHomeTwo />
      <ContactHomeTwo />
      <BlogHomeTwo />
      <SubscribeHomeTwo />
      <FooterOne />
    </Wrapper>
  )
}
