import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Types "../types/books";
import Common "../types/common";

module {
  public func createBook(
    books : List.List<Types.Book>,
    nextId : Nat,
    authorId : Common.UserId,
    input : Types.BookInput,
  ) : Types.Book {
    let now = Time.now();
    let book : Types.Book = {
      id = nextId;
      title = input.title;
      description = input.description;
      coverImage = input.coverImage;
      category = input.category;
      language = input.language;
      ageRating = input.ageRating;
      authorId = authorId;
      status = #Draft;
      createdAt = now;
      updatedAt = now;
      readerCount = 0;
    };
    books.add(book);
    book;
  };

  public func getBook(
    books : List.List<Types.Book>,
    bookId : Common.BookId,
  ) : ?Types.Book {
    books.find(func(b : Types.Book) : Bool { b.id == bookId });
  };

  public func updateBook(
    books : List.List<Types.Book>,
    bookId : Common.BookId,
    callerId : Common.UserId,
    input : Types.BookInput,
  ) : ?Types.Book {
    var updated : ?Types.Book = null;
    books.mapInPlace(func(b : Types.Book) : Types.Book {
      if (b.id == bookId and b.authorId == callerId) {
        let u = {
          b with
          title = input.title;
          description = input.description;
          coverImage = input.coverImage;
          category = input.category;
          language = input.language;
          ageRating = input.ageRating;
          updatedAt = Time.now();
        };
        updated := ?u;
        u;
      } else b;
    });
    updated;
  };

  public func updateBookStatus(
    books : List.List<Types.Book>,
    bookId : Common.BookId,
    callerId : Common.UserId,
    status : Common.BookStatus,
  ) : ?Types.Book {
    var updated : ?Types.Book = null;
    books.mapInPlace(func(b : Types.Book) : Types.Book {
      if (b.id == bookId and b.authorId == callerId) {
        let u = { b with status = status; updatedAt = Time.now() };
        updated := ?u;
        u;
      } else b;
    });
    updated;
  };

  public func deleteBook(
    books : List.List<Types.Book>,
    bookId : Common.BookId,
    callerId : Common.UserId,
  ) : Bool {
    let sizeBefore = books.size();
    let filtered = books.filter(func(b : Types.Book) : Bool {
      not (b.id == bookId and b.authorId == callerId)
    });
    let sizeAfter = filtered.size();
    books.clear();
    books.append(filtered);
    sizeAfter < sizeBefore;
  };

  public func getBooksByAuthor(
    books : List.List<Types.Book>,
    authorId : Common.UserId,
  ) : [Types.Book] {
    books.filter(func(b : Types.Book) : Bool { b.authorId == authorId }).toArray();
  };

  public func getBooksByCategory(
    books : List.List<Types.Book>,
    category : Common.Category,
  ) : [Types.Book] {
    books.filter(func(b : Types.Book) : Bool {
      b.status == #Published and b.category == category
    }).toArray();
  };

  func getRating(ratings : List.List<Types.BookRatingSummary>, bookId : Common.BookId) : Float {
    switch (ratings.find(func(r : Types.BookRatingSummary) : Bool { r.bookId == bookId })) {
      case (?r) r.averageRating;
      case null 0.0;
    };
  };

  public func getTrendingBooks(
    books : List.List<Types.Book>,
    ratings : List.List<Types.BookRatingSummary>,
    limit : Nat,
  ) : [Types.Book] {
    let published = books.filter(func(b : Types.Book) : Bool { b.status == #Published });
    let sorted = published.sort(func(a : Types.Book, b : Types.Book) : { #less; #equal; #greater } {
      let ra = getRating(ratings, a.id);
      let rb = getRating(ratings, b.id);
      if (rb > ra) #less
      else if (ra > rb) #greater
      else #equal;
    });
    let result = List.empty<Types.Book>();
    var i = 0;
    sorted.forEach(func(b : Types.Book) {
      if (i < limit) { result.add(b); i += 1 };
    });
    result.toArray();
  };

  public func getNewBooks(
    books : List.List<Types.Book>,
    limit : Nat,
  ) : [Types.Book] {
    let published = books.filter(func(b : Types.Book) : Bool { b.status == #Published });
    let sorted = published.sort(func(a : Types.Book, b : Types.Book) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt);
    });
    let result = List.empty<Types.Book>();
    var i = 0;
    sorted.forEach(func(b : Types.Book) {
      if (i < limit) { result.add(b); i += 1 };
    });
    result.toArray();
  };

  public func getPopularBooks(
    books : List.List<Types.Book>,
    limit : Nat,
  ) : [Types.Book] {
    let published = books.filter(func(b : Types.Book) : Bool { b.status == #Published });
    let sorted = published.sort(func(a : Types.Book, b : Types.Book) : { #less; #equal; #greater } {
      if (b.readerCount > a.readerCount) #less
      else if (a.readerCount > b.readerCount) #greater
      else #equal;
    });
    let result = List.empty<Types.Book>();
    var i = 0;
    sorted.forEach(func(b : Types.Book) {
      if (i < limit) { result.add(b); i += 1 };
    });
    result.toArray();
  };

  public func getTopRatedBooks(
    books : List.List<Types.Book>,
    ratings : List.List<Types.BookRatingSummary>,
    limit : Nat,
  ) : [Types.Book] {
    let published = books.filter(func(b : Types.Book) : Bool { b.status == #Published });
    let sorted = published.sort(func(a : Types.Book, b : Types.Book) : { #less; #equal; #greater } {
      let ra = getRating(ratings, a.id);
      let rb = getRating(ratings, b.id);
      if (rb > ra) #less
      else if (ra > rb) #greater
      else #equal;
    });
    let result = List.empty<Types.Book>();
    var i = 0;
    sorted.forEach(func(b : Types.Book) {
      if (i < limit) { result.add(b); i += 1 };
    });
    result.toArray();
  };

  public func searchBooks(
    books : List.List<Types.Book>,
    keyword : Text,
  ) : [Types.Book] {
    let lower = keyword.toLower();
    books.filter(func(b : Types.Book) : Bool {
      b.status == #Published and
      (b.title.toLower().contains(#text lower) or b.description.toLower().contains(#text lower))
    }).toArray();
  };

  // Chapters
  public func createChapter(
    chapters : List.List<Types.Chapter>,
    nextId : Nat,
    bookId : Common.BookId,
    authorId : Common.UserId,
    books : List.List<Types.Book>,
    input : Types.ChapterInput,
  ) : Types.Chapter {
    switch (books.find(func(b : Types.Book) : Bool { b.id == bookId and b.authorId == authorId })) {
      case null { Runtime.trap("Book not found or not owned by caller") };
      case (?_) {};
    };
    let now = Time.now();
    let chapter : Types.Chapter = {
      id = nextId;
      bookId = bookId;
      title = input.title;
      content = input.content;
      order = input.order;
      publishedAt = ?now;
      isEdited = false;
      createdAt = now;
    };
    chapters.add(chapter);
    chapter;
  };

  public func getChaptersByBook(
    chapters : List.List<Types.Chapter>,
    bookId : Common.BookId,
  ) : [Types.Chapter] {
    let filtered = chapters.filter(func(c : Types.Chapter) : Bool { c.bookId == bookId });
    let sorted = filtered.sort(func(a : Types.Chapter, b : Types.Chapter) : { #less; #equal; #greater } {
      if (a.order < b.order) #less
      else if (a.order > b.order) #greater
      else #equal;
    });
    sorted.toArray();
  };

  public func getChapter(
    chapters : List.List<Types.Chapter>,
    chapterId : Common.ChapterId,
  ) : ?Types.Chapter {
    chapters.find(func(c : Types.Chapter) : Bool { c.id == chapterId });
  };

  public func updateChapter(
    chapters : List.List<Types.Chapter>,
    books : List.List<Types.Book>,
    chapterId : Common.ChapterId,
    callerId : Common.UserId,
    input : Types.ChapterInput,
  ) : ?Types.Chapter {
    let chapterOpt = chapters.find(func(c : Types.Chapter) : Bool { c.id == chapterId });
    switch (chapterOpt) {
      case null null;
      case (?ch) {
        switch (books.find(func(b : Types.Book) : Bool { b.id == ch.bookId and b.authorId == callerId })) {
          case null null;
          case (?_) {
            var updated : ?Types.Chapter = null;
            chapters.mapInPlace(func(c : Types.Chapter) : Types.Chapter {
              if (c.id == chapterId) {
                let u = {
                  c with
                  title = input.title;
                  content = input.content;
                  order = input.order;
                  isEdited = true;
                };
                updated := ?u;
                u;
              } else c;
            });
            updated;
          };
        };
      };
    };
  };

  public func deleteChapter(
    chapters : List.List<Types.Chapter>,
    books : List.List<Types.Book>,
    chapterId : Common.ChapterId,
    callerId : Common.UserId,
  ) : Bool {
    let chapterOpt = chapters.find(func(c : Types.Chapter) : Bool { c.id == chapterId });
    switch (chapterOpt) {
      case null false;
      case (?ch) {
        switch (books.find(func(b : Types.Book) : Bool { b.id == ch.bookId and b.authorId == callerId })) {
          case null false;
          case (?_) {
            let sizeBefore = chapters.size();
            let filtered = chapters.filter(func(c : Types.Chapter) : Bool { c.id != chapterId });
            chapters.clear();
            chapters.append(filtered);
            chapters.size() < sizeBefore;
          };
        };
      };
    };
  };

  public func incrementReaderCount(
    books : List.List<Types.Book>,
    bookId : Common.BookId,
  ) : () {
    books.mapInPlace(func(b : Types.Book) : Types.Book {
      if (b.id == bookId) { { b with readerCount = b.readerCount + 1 } } else b;
    });
  };
};
