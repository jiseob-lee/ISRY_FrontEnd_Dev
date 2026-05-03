/************************************************
 * @파일명 : pubmsInstMap.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 7. 12. 오전 10:16:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================

/**
 * 지역선택 클릭 이벤트
 */
function onOptMapClick(e) {
    /**@type cpr.controls.Output*/
    var optRgn = e.control;
    var vcGrpMap = app.lookup("grpMap");
    var vcGrpRngMap = app.lookup("grpRngMap");
    var vcImgSubMap = app.lookup("imgSubMap");   
    var vsDefUrl = "theme/common/images/pubms/";
   
    // 지역아웃풋 하이라이트 처리
    vcGrpRngMap.getChildren().forEach(function(optCtrl) {
        if (optCtrl.style.hasClass("select")) {
            optCtrl.style.removeClass("select");
        }
    });
    
    optRgn.style.addClass("select");
    
    if (optRgn.value == "전국") { // 전국일경우
        vcGrpMap.getLayout().setColumnVisible(2, true);
        vcGrpMap.getLayout().setColumnVisible(3, false);
    } else {
        vcGrpMap.getLayout().setColumnVisible(2, false);
        vcGrpMap.getLayout().setColumnVisible(3, true);
        
        // 지역영역 사용자속성에 넣어둔 맵 이미지명 반환      
        vcImgSubMap.src = vsDefUrl + optRgn.userAttr("imgUrl");
        // 이미지 맵 지역타이틀 설정
        var vcOptImgSubTit = app.lookup("optImgSubTitle");
        vcOptImgSubTit.displayExp = "'" + optRgn.value + " '" + " + sstr('" + optRgn.userAttr("subItem") + "', \"img-sub-title\") + '개소'";
    }
    
    // 지역 청소년 쉼터 목록을 구성합니다.
    setRgnInstList(optRgn)
    
}

/**
 * 지역 청소년 쉼터 목록 구성
 * @param {cpr.controls.Output} pcOptRgn 지역 아이템 
 */
function setRgnInstList(pcOptRgn) {
    var vcOptRgn = pcOptRgn;
    // 지역 청소년 쉼터 목록 타이틀 변경
    app.lookup("comFormRgnTitle").title = "[" + vcOptRgn.value + "] 지역 청소년쉼터 목록";
    
    
    util.Control.redraw(app, "grpRgnInstCont");
}