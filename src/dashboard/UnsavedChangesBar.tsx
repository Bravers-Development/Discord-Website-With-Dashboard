import { AlertTriangle, Save, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UnsavedChangesBarProps {
  isDirty: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}

/**
 * Sticky bottom bar shown when the user has unsaved changes.
 * Matches the Discord dashboard UX pattern.
 */
export function UnsavedChangesBar({ isDirty, saving, onSave, onDiscard }: UnsavedChangesBarProps) {
  if (!isDirty) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between gap-3 px-5 py-3 border-t border-amber-500/30 bg-[#1a1625]/95 backdrop-blur-md shadow-[0_-4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">You have unsaved changes</p>
          <p className="text-xs text-gray-400">Changes won't take effect until you save.</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onDiscard}
          disabled={saving}
          className="text-gray-400 hover:text-white border border-white/10 hover:border-white/20"
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Discard
        </Button>
        <Button
          size="sm"
          onClick={onSave}
          disabled={saving}
          className="bg-gradient-to-r from-branding-purple to-branding-red hover:opacity-90 text-white font-semibold px-5 shadow-[0_0_15px_rgba(153,51,255,0.3)]"
        >
          {saving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5 mr-1.5" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
