import ProfileGridCard from '../cards/ProfileGridCard';

export default function StaffGrid({ item }: { item: any[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {item.map((member) => (
        <ProfileGridCard 
          key={member.id} 
          item={{
            ...member,
            tagLine: member.role,
            bannerImage: member.banner,
            reviews: member.reviewsCount || member.reviews || 0,
            organizationName: member.organizationName || member.organization?.name,
            organizationAvatar: member.organizationAvatar || member.organization?.logo_url,
          }} 
        />
      ))}
    </div>
  );
}
