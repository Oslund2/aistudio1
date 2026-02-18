
import { Paperclip, Link2, Upload, X } from 'lucide-react';
import { Initiative } from '../../types';

interface AttachmentsProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

const SLOT_COUNT = 6;

export function Attachments({ initiative, onChange }: AttachmentsProps) {
  const getAttachment = (slot: number) =>
    initiative.attachments.find((a) => a.slot === slot);

  const handleFileChange = (slot: number, file: File | null) => {
    if (!file) {
      onChange({
        attachments: initiative.attachments.filter((a) => a.slot !== slot),
      });
      return;
    }

    // In a real app, we'd upload to storage; here we simulate with a local URL
    const url = URL.createObjectURL(file);
    const existing = getAttachment(slot);
    if (existing) {
      onChange({
        attachments: initiative.attachments.map((a) =>
          a.slot === slot
            ? { ...a, fileName: file.name, url, uploadedAt: new Date().toISOString() }
            : a
        ),
      });
    } else {
      onChange({
        attachments: [
          ...initiative.attachments,
          {
            id: Math.random().toString(36).slice(2, 10),
            slot,
            fileName: file.name,
            url,
            uploadedAt: new Date().toISOString(),
          },
        ],
      });
    }
  };

  const removeAttachment = (slot: number) => {
    onChange({ attachments: initiative.attachments.filter((a) => a.slot !== slot) });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
          <Paperclip size={16} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-800">File Attachments</h3>
          <span className="text-xs text-gray-400 ml-auto">Up to 6 files</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: SLOT_COUNT }, (_, i) => i + 1).map((slot) => {
            const attachment = getAttachment(slot);

            return (
              <div
                key={slot}
                className={`relative rounded-xl border-2 border-dashed transition-all ${
                  attachment
                    ? 'border-blue-200 bg-blue-50/50'
                    : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
                }`}
              >
                {attachment ? (
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                          <Paperclip size={14} className="text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-gray-800 truncate">{attachment.fileName}</div>
                          <div className="text-[10px] text-gray-400">
                            {new Date(attachment.uploadedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeAttachment(slot)}
                        className="p-1 rounded-md text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 text-[10px] text-blue-600 hover:underline block"
                    >
                      Open file
                    </a>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 cursor-pointer group">
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 group-hover:border-blue-300 flex items-center justify-center mb-3 transition-colors shadow-sm">
                      <Upload size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <span className="text-xs font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                      Attachment {slot}
                    </span>
                    <span className="text-[10px] text-gray-400 mt-0.5">Click to upload</span>
                    <input
                      type="file"
                      className="sr-only"
                      onChange={(e) => handleFileChange(slot, e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* URL Links */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Link2 size={16} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-800">Other Attachment Links</h3>
        </div>
        <textarea
          value={initiative.otherAttachmentLinks}
          onChange={(e) => onChange({ otherAttachmentLinks: e.target.value })}
          placeholder="Add URLs to relevant documents, SharePoint folders, Confluence pages, etc. (one per line)…"
          rows={5}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 resize-y font-mono"
        />
        {initiative.otherAttachmentLinks && (
          <div className="mt-3 space-y-1">
            {initiative.otherAttachmentLinks
              .split('\n')
              .filter((l) => l.trim().startsWith('http'))
              .map((url, i) => (
                <a
                  key={i}
                  href={url.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
                >
                  <Link2 size={10} />
                  {url.trim()}
                </a>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
