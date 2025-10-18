"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Edit3, Trash2, ExternalLink, Image, Star, Calendar, Lock, BarChart3, Share2 } from "lucide-react";
import { Link as LinkType } from "@/lib/api";

interface SortableLinkItemProps {
  link: LinkType;
  onEdit: (link: LinkType) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export function SortableLinkItem({ link, onEdit, onDelete, onToggle }: SortableLinkItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg border border-gray-200 p-4 ${
        isDragging ? 'shadow-lg z-50' : ''
      }`}
    >
      <div className="flex items-center space-x-4">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical size={20} />
        </div>

        {/* Link Content */}
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h4 className="font-medium text-gray-900">{link.title}</h4>
            <button
              onClick={() => onEdit(link)}
              className="text-gray-400 hover:text-gray-600"
              title="Edit link"
            >
              <Edit3 size={16} />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-1">{link.url}</p>
          <div className="flex items-center space-x-4 mt-2">
            <div className="flex items-center space-x-1 text-gray-400">
              <ExternalLink size={14} />
              <Image size={14} />
              <Star size={14} />
              <Calendar size={14} />
              <Lock size={14} />
              <Lock size={14} />
            </div>
            <div className="flex items-center space-x-1 text-gray-500">
              <BarChart3 size={14} />
              <span className="text-sm">{link.clickCount} clicks</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-3">
          <button className="text-gray-400 hover:text-gray-600">
            <Share2 size={18} />
          </button>
          <button
            onClick={() => onToggle(link.id)}
            className={`w-12 h-6 rounded-full transition-colors ${
              link.isActive ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full transition-transform ${
                link.isActive ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            ></div>
          </button>
          <button
            onClick={() => onDelete(link.id)}
            className="text-gray-400 hover:text-red-500"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

