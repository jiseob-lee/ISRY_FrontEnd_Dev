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
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            var ctpvCd = util.DataMap.getValue(app, "dmListParam", "CTPV_CD");
            
            if (ctpvCd != "") {
                var profile = util.Auth.getUserInfo(app, "PROFILE");  
                if (profile == 'pre' || profile == 'real2') {  //인터넷 환경만 실행
                    var dsMapCrdnt = app.lookup("dsMapCrdnt");
                    dsMapCrdnt.setFilter("CTPV_CD ^= '" + ctpvCd + "'");
                    var yDnts = dsMapCrdnt.getValue(0, "YDNTS");
                    var xDnts = dsMapCrdnt.getValue(0, "XDNTS");
                
                    displayMap(app.lookup("dsList").getColumnData("BPLC_PST_ADDR"), yDnts, xDnts); //주소들
                }
            }
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            util.Control.redraw(app, "grpData");
            
        }        
    });
}

/**
 * 시도 숫자 데이터 조회
 * @param )
 */
function doCtpvList() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subCtpvList", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
            
        util.Control.redraw(app, "grpData");
        
        var rowCount = util.DataSet.getRowCount(app, "dsCtpvList");
        
        for(var i = 0; i < rowCount; i++){
            var ctpvCd = util.DataSet.getValue(app, "dsCtpvList", i, "CTPV_CD");
            var ctpvNm = util.DataSet.getValue(app, "dsCtpvList", i, "CTPV_NM");
            var ctpvCnt = util.DataSet.getValue(app, "dsCtpvList", i, "CTPV_CNT");
            /** @type cpr.controls.Output */
            var optRgn = app.lookup("opt" + (i+1).toString());
            
            optRgn.userAttr({
            	CTPV_CD : ctpvCd,
            	CTPV_NM : ctpvNm,
                CTPV_CNT : ctpvCnt,
            });
             
            optRgn.displayExp =  "'" + optRgn.userAttr("CTPV_NM") + " '" + " + sstr('" + optRgn.userAttr("CTPV_CNT") + "', \"sub-title\") + '개소'";
                
        }

        for(var i = 1; i < rowCount; i++){
            var ctpvCnt = util.DataSet.getValue(app, "dsCtpvList", i, "CTPV_CNT");
            /** @type cpr.controls.Output */
            var optImg = app.lookup("opt" + (i + 101).toString());
            
            optImg.value =  ctpvCnt;
        }

        //전국 count
        var ctpvCnt = util.DataSet.getValue(app, "dsCtpvList", 0, "CTPV_CNT");
        var vcOptImgMainTit = app.lookup("optImgMainTitle");
        vcOptImgMainTit.value = ctpvCnt;

        doList();
            
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    var profile = util.Auth.getUserInfo(app, "PROFILE");

    util.Submit.send(app, "subInit", function(pbSuccess) {
        if (pbSuccess) {
            var dmContextPath = app.lookup("dmContextPath");
            var contextPath = dmContextPath.getValue("contextPath");
        
            cpr.core.ResourceLoader.loadScript("//dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=53cc6fe2652729e13478d5b59d0a8639&libraries=services")
            .then(function(input) {
                cpr.core.ResourceLoader.loadScript(contextPath + "/js/instInfoMap.js?profile=" + profile)
                    .then(function(input) {
                });
            });
        }
    });
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            // 전국조회
            util.Control.redraw(app, "grpData");

            doCtpvList();
        
        }
    });
    
}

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
    
    if (optRgn.userAttr("CTPV_CD") == "00") { // 전국일경우
        vcGrpMap.getLayout().setColumnVisible(2, true);
        vcGrpMap.getLayout().setColumnVisible(3, false);
        var vcOptImgMainTit = app.lookup("optImgMainTitle");
        vcOptImgMainTit.displayExp = "'" + optRgn.userAttr("CTPV_NM") + " '" + " + sstr('" + optRgn.userAttr("CTPV_CNT") + "', \"img-sub-title\") + '개소'";
        
    } else {
        vcGrpMap.getLayout().setColumnVisible(2, false);
        vcGrpMap.getLayout().setColumnVisible(3, true);
        
        // 지역영역 사용자속성에 넣어둔 맵 이미지명 반환      
        //vcImgSubMap.src = vsDefUrl + optRgn.userAttr("imgUrl");
        // 이미지 맵 지역타이틀 설정
        //var vcOptImgSubTit = app.lookup("optImgSubTitle");
        //vcOptImgSubTit.displayExp = "'" + optRgn.userAttr("CTPV_NM") + " '" + " + sstr('" + optRgn.userAttr("CTPV_CNT") + "', \"img-sub-title\") + '개소'";
        //vcOptImgSubTit.displayExp = "'[' + optRgn.userAttr("CTPV_NM") + ']' + optRgn.userAttr("CTPV_CNT") ";
        
    }
            
    if (optRgn.userAttr("CTPV_CD") == "00") {
        util.DataMap.setValue(app, "dmListParam", "CTPV_CD", "");
    } else {
        util.DataMap.setValue(app, "dmListParam", "CTPV_CD", optRgn.userAttr("CTPV_CD"));
    }
    
    doList();
    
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
    app.lookup("comtitle3").title = "[" + vcOptRgn.userAttr("CTPV_NM") + "] 지역 청소년쉼터 목록";
    
    util.Control.redraw(app, "grpRgnInstCont");
}

