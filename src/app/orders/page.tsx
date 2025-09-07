"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format, formatDistanceToNow } from "date-fns";
import {
  Clock,
  MapPin,
  Package,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Order, OrderStatus } from "@/models";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import CreateOrder from "@/components/create-order";
import { useOrders } from "@/hooks/useOrder";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useModal } from "@/hooks/use-modal";

const statusVariant: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
  delivered_pending: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  completed: "bg-green-100 text-green-800 hover:bg-green-100",
};

const ITEMS_PER_PAGE = 10;

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: allOrders = [], isLoading } = useOrders();

  // Filter orders based on search term
  const filteredOrders = useMemo(() => {
    if (!debouncedSearch) return allOrders;

    const searchTerm = debouncedSearch.toLowerCase();
    return allOrders.filter(
      (order) =>
        order.id.toLowerCase().includes(searchTerm) ||
        order.status.toLowerCase().includes(searchTerm) ||
        order.pickup.lat.toString().includes(searchTerm) ||
        order.pickup.lng.toString().includes(searchTerm) ||
        order.dropoff.lat.toString().includes(searchTerm) ||
        order.dropoff.lng.toString().includes(searchTerm) ||
        order.weight.toString().includes(searchTerm)
    );
  }, [allOrders, debouncedSearch]);

  // Calculate pagination
  const totalItems = filteredOrders.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const currentPage = Math.min(page, Math.max(1, totalPages || 1));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1); // Reset to first page on new search
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const { isOpen, toggleModal } = useModal();

  const LoadingSkeleton = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <CardHeader className="space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="text-center py-12 border-2 border-dashed rounded-lg">
      <Package className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">
        {search ? "No matching orders found" : "No orders"}
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        {search
          ? "Try adjusting your search to find what you're looking for."
          : "Get started by creating a new order."}
      </p>
      {!search && (
        <div className="mt-6">
          <Button onClick={toggleModal}>Create Order</Button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {isOpen && <CreateOrder open={isOpen} onClose={toggleModal} />}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
            <p className="text-muted-foreground">
              Manage and track your delivery orders
            </p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search orders..."
                className="pl-8 w-full"
                value={search}
                onChange={handleSearch}
              />
            </div>
            <Button onClick={toggleModal}>Create Order</Button>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : !paginatedOrders.length ? (
          <EmptyState />
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {paginatedOrders.map((order: Order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-2 mt-6">
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    • {totalItems} total orders
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    className="hidden h-8 w-8 p-0 lg:flex"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                    <span className="sr-only">First page</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handlePageChange(Math.max(1, currentPage - 1))
                    }
                    disabled={currentPage === 1}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Previous page</span>
                  </Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    // Show page numbers around current page
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={
                          pageNum === currentPage ? "default" : "outline"
                        }
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handlePageChange(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Next page</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    className="hidden h-8 w-8 p-0 lg:flex"
                  >
                    <ChevronsRight className="h-4 w-4" />
                    <span className="sr-only">Last page</span>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function OrderCard({ order }: { order: Order }) {
  const router = useRouter();

  return (
    <Card
      onClick={() =>
        router.push(`/tracking/${order.id}?token=${order.trackingToken}`)
      }
      className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50 group"
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg font-semibold group-hover:text-primary">
              Order #{order.id.slice(0, 8)}
            </CardTitle>
            <CardDescription className="mt-1">
              {format(new Date(order.windowStart), "MMM d, yyyy • h:mm a")}
            </CardDescription>
          </div>
          <Badge className={statusVariant[order.status]}>
            {order.status.replace(/_/g, " ")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium">Pickup Location</p>
            <p className="text-sm text-muted-foreground">
              {order.pickup.lat.toFixed(6)}, {order.pickup.lng.toFixed(6)}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium">Dropoff Location</p>
            <p className="text-sm text-muted-foreground">
              {order.dropoff.lat.toFixed(6)}, {order.dropoff.lng.toFixed(6)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Package className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <p className="text-sm">
            <span className="font-medium">Weight:</span>{" "}
            <span className="text-muted-foreground">{order.weight} kg</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <div>
            <p className="text-sm font-medium">Delivery Window</p>
            <p className="text-sm text-muted-foreground">
              {format(new Date(order.windowStart), "MMM d, h:mm a")} -{" "}
              {format(new Date(order.windowEnd), "h:mm a")}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t pt-3">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="h-4 w-4 mr-1" />
            {formatDistanceToNow(new Date(order.windowStart), {
              addSuffix: true,
            })}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary/80"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/tracking/${order.id}?token=${order.trackingToken}`);
            }}
          >
            Track Order
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
