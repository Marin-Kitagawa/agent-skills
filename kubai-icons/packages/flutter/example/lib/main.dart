import 'package:flutter/widgets.dart';
import 'package:kubai_icons/catalog.dart';
import 'package:kubai_icons/kubai_icons.dart';

void main() => runApp(const ExampleApp());

const Color _ink = Color(0xFF1B2233),
    _faint = Color(0xFFE4E8F0),
    _paper = Color(0xFFFFFFFF);

/// The app.
class ExampleApp extends StatelessWidget {
  /// Shows the examples and the gallery.
  const ExampleApp({super.key});

  @override
  Widget build(BuildContext context) => WidgetsApp(
    title: 'Kubai Icons',
    color: kubaiBlue,
    debugShowCheckedModeBanner: false,
    textStyle: const TextStyle(color: _ink, fontSize: 14, height: 1.4),
    pageRouteBuilder: <T>(settings, builder) => PageRouteBuilder<T>(
      settings: settings,
      pageBuilder: (context, _, _) => builder(context),
    ),
    home: const ColoredBox(
      color: _paper,
      child: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Examples(),
            Expanded(child: Gallery()),
          ],
        ),
      ),
    ),
  );
}

/// The ways to play an icon.
class Examples extends StatefulWidget {
  /// Shows them in a row.
  const Examples({super.key});

  @override
  State<Examples> createState() => _ExamplesState();
}

class _ExamplesState extends State<Examples> {
  int _unread = 0;
  bool _searching = false, _saved = false;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.all(20),
    child: Wrap(
      spacing: 12,
      runSpacing: 12,
      children: [
        // Plays when any part of the button is hovered, tapped or focused.
        const _Button(
          label: 'Open',
          icon: KubaiIcon(KubaiIcons.folder, color: kubaiBlue),
        ),
        // Plays once each time the value changes.
        _Button(
          label: 'Unread: $_unread',
          icon: KubaiDuotoneIcon(
            KubaiDuotoneIcons.bell,
            color: kubaiIndigo,
            trigger: _unread,
          ),
          onTap: () => setState(() => _unread++),
        ),
        // Plays for as long as the state is true.
        _Button(
          label: _searching ? 'Searching…' : 'Search for networks',
          icon: KubaiLineIcon(KubaiLineIcons.wifi, active: _searching),
          onTap: () => setState(() => _searching = !_searching),
        ),
        // The bookmarks are on or off.
        _Button(
          label: _saved ? 'Saved' : 'Save',
          icon: KubaiIcon(
            KubaiIcons.bookmark,
            color: kubaiBlue,
            selected: _saved,
          ),
          onTap: () => setState(() => _saved = !_saved),
        ),
      ],
    ),
  );
}

class _Button extends StatelessWidget {
  const _Button({required this.label, required this.icon, this.onTap});

  final String label;
  final Widget icon;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => KubaiMotionArea(
    child: GestureDetector(
      onTap: onTap,
      child: DecoratedBox(
        decoration: BoxDecoration(
          border: Border.all(color: _faint),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: 8,
            children: [icon, Text(label)],
          ),
        ),
      ),
    ),
  );
}

/// The three styles.
enum IconStyle {
  /// Shaded surfaces with a soft shadow.
  layered('Layered'),

  /// A dark shape on a light one.
  duotone('Two-tone'),

  /// Lines of any width.
  line('Line');

  const IconStyle(this.label);

  /// The name to show.
  final String label;

  /// Every icon of the style.
  List<KubaiCatalogEntry<Object>> get entries => switch (this) {
    layered => KubaiCatalog.layered,
    duotone => KubaiCatalog.duotone,
    line => KubaiCatalog.line,
  };
}

/// Every icon of one style, narrowed by a search.
class Gallery extends StatefulWidget {
  /// Shows the layered icons first.
  const Gallery({super.key});

  @override
  State<Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<Gallery> {
  final TextEditingController _query = TextEditingController();
  final FocusNode _focus = FocusNode();
  IconStyle _style = IconStyle.layered;

  @override
  void dispose() {
    _query.dispose();
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final found = [
      for (final entry in _style.entries)
        if (entry.matches(_query.text.trim())) entry,
    ];
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Row(
            spacing: 16,
            children: [
              for (final style in IconStyle.values)
                GestureDetector(
                  onTap: () => setState(() => _style = style),
                  child: Text(
                    style.label,
                    style: TextStyle(color: style == _style ? kubaiBlue : _ink),
                  ),
                ),
              Expanded(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: _faint,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 8,
                    ),
                    child: EditableText(
                      controller: _query,
                      focusNode: _focus,
                      style: DefaultTextStyle.of(context).style,
                      cursorColor: kubaiBlue,
                      backgroundCursorColor: _faint,
                      onChanged: (_) => setState(() {}),
                    ),
                  ),
                ),
              ),
              Text('${found.length} icons'),
            ],
          ),
        ),
        Expanded(
          child: GridView.builder(
            padding: const EdgeInsets.all(20),
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 104,
              mainAxisExtent: 92,
            ),
            itemCount: found.length,
            itemBuilder: (context, i) =>
                _Cell(found[i], key: ValueKey(found[i].icon)),
          ),
        ),
      ],
    );
  }
}

class _Cell extends StatelessWidget {
  const _Cell(this.entry, {super.key});

  final KubaiCatalogEntry<Object> entry;

  @override
  Widget build(BuildContext context) => KubaiMotionArea(
    child: Column(
      mainAxisAlignment: MainAxisAlignment.center,
      spacing: 8,
      children: [
        switch (entry.icon) {
          final KubaiIconData icon => KubaiIcon(
            icon,
            size: 40,
            color: kubaiBlue,
          ),
          final KubaiDuotoneIconData icon => KubaiDuotoneIcon(
            icon,
            size: 32,
            color: kubaiIndigo,
          ),
          final KubaiLineIconData icon => KubaiLineIcon(icon, size: 32),
          _ => const SizedBox.shrink(),
        },
        Text(
          entry.name,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: const TextStyle(fontSize: 11),
        ),
      ],
    ),
  );
}
