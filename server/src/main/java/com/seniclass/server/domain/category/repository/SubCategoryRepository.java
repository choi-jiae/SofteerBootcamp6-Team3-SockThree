package com.seniclass.server.domain.category.repository;

import com.seniclass.server.domain.category.domain.SubCategory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface SubCategoryRepository extends JpaRepository<SubCategory, Long> {

    @Query(
            """
           select sc
           from SubCategory sc
           join fetch sc.mainCategory mc
           order by mc.name asc, sc.name asc
           """)
    List<SubCategory> findAllWithMainCategory();
}
