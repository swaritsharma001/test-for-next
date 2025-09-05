
import { useState } from "react";
import { GetServerSideProps } from 'next'
import Head from 'next/head'
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PropertyFilters } from "@/components/PropertyFilters";
import { PropertyCard } from "@/components/PropertyCard";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { PropertyListingSkeleton } from "@/components/skeletons/PropertySkeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface Property {
  id: string
  title: string
  price: string
  location: string
  bedrooms: number
  bathrooms: number
  area: string
  image: string
  type: string
  featured: boolean
  status: string
  sale_status: string
  developer: string
}

interface PropertiesPageProps {
  properties: Property[]
  currentPage: number
  totalPages: number
  totalProperties: number
  searchParams: any
  seoData: {
    title: string
    description: string
    keywords: string
    canonicalUrl: string
  }
}

const Properties = ({ 
  properties: initialProperties, 
  currentPage: initialPage, 
  totalPages, 
  totalProperties,
  searchParams,
  seoData 
}: PropertiesPageProps) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(false);
  const [allProperties, setAllProperties] = useState<Property[]>(initialProperties);
  const [filters, setFilters] = useState({
    location: searchParams.location || "",
    minPrice: searchParams.minPrice || "",
    maxPrice: searchParams.maxPrice || "",
    propertyType: searchParams.propertyType || "",
    status: searchParams.status || "",
    sale_status: searchParams.sale_status || "",
    area: searchParams.area || "",
    developer: searchParams.developer || ""
  });

  const handleFilterSubmit = () => {
    setIsLoading(true)
    const query = new URLSearchParams()
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value) query.append(key, value)
    })
    
    // Redirect to same page with new filters
    window.location.href = `/properties?${query.toString()}`
  };

  const handlePageChange = (page: number) => {
    setIsLoading(true)
    const query = new URLSearchParams(window.location.search)
    query.set('page', page.toString())
    window.location.href = `/properties?${query.toString()}`
  };

  const getPaginationRange = () => {
    const delta = 2;
    const range: (number | string)[] = [];
    const left = Math.max(2, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);

    range.push(1);
    if (left > 2) range.push("...");
    for (let i = left; i <= right; i++) range.push(i);
    if (right < totalPages - 1) range.push("...");
    if (totalPages > 1) range.push(totalPages);

    return range;
  };

  return (
    <>
      <Head>
        <title>{seoData.title}</title>
        <meta name="description" content={seoData.description} />
        <meta name="keywords" content={seoData.keywords} />
        <meta property="og:title" content={seoData.title} />
        <meta property="og:description" content={seoData.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={seoData.canonicalUrl} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={seoData.canonicalUrl} />
        <meta name="robots" content="index, follow" />
      </Head>

      <div className="min-h-screen bg-background">
        <Header />

        <section className="pt-32 pb-16 bg-gradient-to-br from-background to-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                All{" "}
                <span className="bg-gradient-to-r from-luxury to-luxury-light bg-clip-text text-transparent">
                  Properties
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                Explore our complete collection of luxury properties in Dubai's
                most prestigious locations
              </p>

              <div className="max-w-4xl mx-auto">
                <PropertyFilters
                  filters={filters}
                  setFilters={setFilters}
                  onFilterSubmit={handleFilterSubmit}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">
                {isLoading
                  ? "Loading Properties..."
                  : `Showing ${allProperties.length} of ${totalProperties} Properties`}
              </h2>
              {!isLoading && (
                <div className="text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </div>
              )}
            </div>

            {isLoading ? (
              <PropertyListingSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {allProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}

            {!isLoading && totalPages > 1 && (
              <div className="mt-12">
                <Pagination>
                  <PaginationContent>
                    {currentPage > 1 && (
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => handlePageChange(currentPage - 1)}
                          className="cursor-pointer"
                        />
                      </PaginationItem>
                    )}

                    {getPaginationRange().map((page, idx) =>
                      page === "..." ? (
                        <PaginationItem key={idx}>
                          <span className="px-3 py-2">...</span>
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => handlePageChange(Number(page))}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    )}

                    {currentPage < totalPages && (
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => handlePageChange(currentPage + 1)}
                          className="cursor-pointer"
                        />
                      </PaginationItem>
                    )}
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
        </section>

        <Footer />
        <FloatingActionButton />
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL
    const page = Number(query.page) || 1
    const propertiesPerPage = 12

    // Build search parameters
    const searchParams = {
      location: query.location as string || "",
      minPrice: query.minPrice as string || "",
      maxPrice: query.maxPrice as string || "",
      propertyType: query.propertyType as string || "",
      status: query.status as string || "",
      sale_status: query.sale_status as string || "",
      area: query.area as string || "",
      developer: query.developer as string || ""
    }

    let properties: Property[] = []
    let totalPages = 1
    let totalProperties = 0

    if (baseUrl) {
      try {
        const queryString = new URLSearchParams({
          page: page.toString(),
          limit: propertiesPerPage.toString(),
          ...Object.fromEntries(Object.entries(searchParams).filter(([_, v]) => v))
        }).toString()

        const response = await fetch(`${baseUrl}/property?${queryString}`)
        
        if (response.ok) {
          const apiData = await response.json()
          totalPages = apiData.totalPages || 1
          totalProperties = apiData.totalProperties || 0

          // Transform properties data
          properties = (apiData.properties || []).map((property: any) => {
            let imageUrl = ""
            try {
              const parsedImage = JSON.parse(property.cover_image_url)
              imageUrl = parsedImage.url || ""
            } catch {
              imageUrl = "/assets/penthouse-1.jpg"
            }

            return {
              id: property.id.toString(),
              title: property.name,
              price: `AED ${property.min_price?.toLocaleString() || "Price on request"}`,
              location: `${property.area || "Dubai"}, UAE`,
              bedrooms: 2,
              bathrooms: 2,
              area: property.area_unit ? `${property.area_unit}` : "Size varies",
              image: imageUrl,
              type: property.status || "Apartment",
              featured: property.sale_status === 'Presale(EOI)',
              status: property.status || "",
              sale_status: property.sale_status || "",
              developer: property.developer || ""
            }
          })
        }
      } catch (error) {
        console.error('Error fetching properties:', error)
      }
    }

    // Build filter description for SEO
    const filterDescriptions = []
    if (searchParams.location) filterDescriptions.push(`in ${searchParams.location}`)
    if (searchParams.developer) filterDescriptions.push(`by ${searchParams.developer}`)
    if (searchParams.status) filterDescriptions.push(searchParams.status)

    const filterText = filterDescriptions.length > 0 ? ` ${filterDescriptions.join(', ')}` : ''
    const pageText = page > 1 ? ` - Page ${page}` : ''

    const seoData = {
      title: `Dubai Luxury Properties${filterText}${pageText} | Roar Realty`,
      description: `Browse ${totalProperties}+ premium properties for sale in Dubai${filterText}. Find apartments, villas, and penthouses in Dubai's most prestigious locations with Roar Realty.`,
      keywords: `Dubai properties${filterText}, luxury real estate Dubai, apartments for sale Dubai, Dubai property listings, Roar Realty Dubai`,
      canonicalUrl: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://roarrealty.ae'}/properties${Object.keys(query).length > 0 ? `?${new URLSearchParams(query as Record<string, string>).toString()}` : ''}`
    }

    return {
      props: {
        properties,
        currentPage: page,
        totalPages,
        totalProperties,
        searchParams,
        seoData
      }
    }
  } catch (error) {
    console.error('Error in getServerSideProps:', error)
    
    return {
      props: {
        properties: [],
        currentPage: 1,
        totalPages: 1,
        totalProperties: 0,
        searchParams: {},
        seoData: {
          title: "Dubai Luxury Properties | Roar Realty",
          description: "Browse premium properties for sale in Dubai. Find apartments, villas, and penthouses in Dubai's most prestigious locations.",
          keywords: "Dubai properties, luxury real estate Dubai, apartments for sale Dubai",
          canonicalUrl: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://roarreality.ae'}/properties`
        }
      }
    }
  }
}

export default Properties;
