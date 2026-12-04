// Direct headless fallback when the host disallows REA's local bridge socket.
// Analysis inputs are caller assertions tied to the qualified REV00 ROM.
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.DecompInterface;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.Function;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import java.nio.file.Files;
import java.nio.file.Path;

public class ExportSonic extends GhidraScript {
    @Override public void run() throws Exception {
        String[] args = getScriptArgs();
        if (args.length != 1) throw new IllegalArgumentException("Pass an absolute output JSON path");
        long[] entries = {0x29da, 0x1452, 0x171e};
        String[] names = {"CalcSine", "NemDecToRAM", "EniDec"};
        JsonArray functions = new JsonArray();
        DecompInterface decompiler = new DecompInterface();
        try {
            if (!decompiler.openProgram(currentProgram)) throw new IllegalStateException("Cannot open program");
            for (int i=0; i<entries.length; i++) {
                Address address = toAddr(entries[i]);
                disassemble(address);
                Function f = getFunctionAt(address);
                if (f == null) f = createFunction(address, names[i]);
                if (f == null) throw new IllegalStateException("Function creation failed: " + names[i]);
                var result = decompiler.decompileFunction(f, 60, monitor);
                if (!result.decompileCompleted()) throw new IllegalStateException(result.getErrorMessage());
                JsonObject item = new JsonObject();
                item.addProperty("name", names[i]);
                item.addProperty("entry", "0x" + Long.toHexString(entries[i]));
                item.addProperty("pseudocode", result.getDecompiledFunction().getC());
                functions.add(item);
            }
        } finally { decompiler.dispose(); }
        JsonObject output = new JsonObject();
        output.addProperty("method", "Direct Ghidra headless; REA bridge unavailable on this host");
        output.addProperty("rom_sha256", currentProgram.getExecutableSHA256());
        output.addProperty("scope", "Three caller-seeded function entries. Pseudocode is an analysis aid, not recovered original source or correctness proof.");
        output.add("functions", functions);
        Files.writeString(Path.of(args[0]), output.toString() + "\n");
    }
}
