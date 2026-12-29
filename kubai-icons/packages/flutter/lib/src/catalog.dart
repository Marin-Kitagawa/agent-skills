import 'package:flutter/foundation.dart';

import 'duotone/duotone_data.dart';
import 'layered/layered_data.dart';
import 'line/line_data.dart';

part 'catalog.g.dart';

/// A category icons are filed under.
@immutable
class KubaiCategory {
  /// The category [id], shown as [label].
  const KubaiCategory(this.id, {required this.label});

  /// The id, as in [KubaiCatalogEntry.category].
  final String id;

  /// The name to show.
  final String label;
}

/// An icon with what a picker needs to file it and find it.
@immutable
class KubaiCatalogEntry<T> {
  /// The entry of [icon].
  const KubaiCatalogEntry(this.icon, {required this.category, required this.tags, this.base});

  /// The icon: a [KubaiIconData], [KubaiDuotoneIconData] or [KubaiLineIconData].
  final T icon;

  /// The id of its category.
  final String category;

  /// The name of the icon that this one adds a badge or a slash to: `folder` for `folder-plus`.
  /// Leave out the entries that have one for a shorter list.
  final String? base;

  /// Words to find it by, in English.
  final List<String> tags;

  /// The icon's name.
  String get name => switch (icon) {
    KubaiIconData(:final name) || KubaiDuotoneIconData(:final name) || KubaiLineIconData(:final name) => name,
    _ => '$icon',
  };

  /// Whether every word of [query] is in the icon's name, category or tags.
  bool matches(String query) => query
      .toLowerCase()
      .split(RegExp(r'[\s-]+'))
      .every((word) => name.contains(word) || category.contains(word) || tags.any((t) => t.toLowerCase().contains(word)));
}

/// Every icon of every style, for a picker or a search.
///
/// An app that uses a list from here ships all the icons of that style. Name icons by their
/// constants, such as `KubaiIcons.folder`, to ship only those.
abstract final class KubaiCatalog {
  /// The categories, in the order to show them.
  static const List<KubaiCategory> categories = _categories;

  /// The layered icons, each followed later in the list by its badged and slashed versions.
  static const List<KubaiCatalogEntry<KubaiIconData>> layered = _layered;

  /// The two-tone icons.
  static const List<KubaiCatalogEntry<KubaiDuotoneIconData>> duotone = _duotone;

  /// The line icons.
  static const List<KubaiCatalogEntry<KubaiLineIconData>> line = _line;
}
