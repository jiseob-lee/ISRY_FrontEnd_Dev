/************************************************
 * @파일명     : dscsnUneartList.js
 * @프로그램명 : 발굴 목록조회 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 5. 16. 오후 4:55:52
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.05.16 : Kwon.Min.Seo] 최초작성 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value;   // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
//var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

var msCrudType    = "READ"; // step에 따른 탭 상태
var vsDscsnNo     = "";     // 상담번호
var vsDscsnNo     = "";     // 상담번호
var vsUneartType  = " ";   // 발굴유형구분코드 체크(01:발굴,02:아웃리치,03:긴급개입,04:연계)

/* 버튼권한 제어*/
var inqUseYn = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN"); //상세조회버튼사용여부
var regUseYn = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");    //등록버튼사용여부
var mdfUseYn = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");  //수정버튼사용여부
var delUseYn = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");    //삭제버튼사용여부
var mngUseYn = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다

/* 버튼*/
var boInqUser = true;   /* 목록*/
var boDtlUser = true;   /* 상세*/
var boMngUser = true;   /* 관리*/
var boReqUser = true;   /* 저장*/
var boMdfUser = true;   /* 수정*/
var boDelUser = true;   /* 삭제*/
var btnUseVal = {};     /* 상세전달Value*/
 

//=================================================================================
// [Function]
//================================================================================= 
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                var vcGrdList = app.lookup("grdList");
                var vsRowCnt = vcGrdList.getRowCount();                    
                
                if(vsRowCnt == 0){

                    util.Msg.notify(app, "INF-M000", "조회 할 자료가 없습니다!");
                } else {

                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
        }
       app.lookup("ipb_TRPR_NM1").focus();         
    });
}

/**
 * 데이터 저장
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grpList","MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/** 권한그룹코드 화면버튼 권한
 * @param {cpr.core.AppInstance} app 앱인스턴스 (필수)
 * @param {String} paInsertBtnId 등록버튼ID
 * @param {String} paUpdateBtnId 수정버튼ID
 * @param {String} paDeleteBtnId 삭제버튼ID
 * @param {String} paSaveBtnId   저장버튼ID
 */
function setUserBtnAuth(app, paInsertBtnId, paUpdateBtnId, paDeleteBtnId, paSaveBtnId){
    
    /* 권한코드 get*/
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종*/
    boInqUser = (inqUseYn == 'Y' ? true : false);
    boDtlUser = (dtlUseYn == 'Y' ? true : false);
    boMngUser = (mngUseYn == 'Y' ? true : false);
    boReqUser = (regUseYn == 'Y' ? true : false);
    boMdfUser = (mdfUseYn == 'Y' ? true : false);
    boDelUser = (delUseYn == 'Y' ? true : false);
    
    paInsertBtnId != null ? paInsertBtnId : null;
    paUpdateBtnId != null ? paUpdateBtnId : null;
    paDeleteBtnId != null ? paDeleteBtnId : null;
    paSaveBtnId != null ? paSaveBtnId : null;
    
    /* 등록*/
    if (! ValueUtil.isNull(paInsertBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paInsertBtnId);
    }
    /* 저장*/
    if (! ValueUtil.isNull(paSaveBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paSaveBtnId);
    }
    /* 수정*/
    if (! ValueUtil.isNull(paUpdateBtnId)) {
        if (! boMdfUser) util.Control.setVisible(app, false, paUpdateBtnId);
    }
    /* 삭제*/
    if (! ValueUtil.isNull(paDeleteBtnId)) {
        if (! boDelUser) util.Control.setVisible(app, false, paDeleteBtnId);
    }
    
    btnUseVal = {
                "INQ_BUTTON_USE_YN"     : inqUseYn,   /* 목록*/
                "DTL_INQ_BUTTON_USE_YN" : dtlUseYn,   /* 상세*/
                "MNG_BUTTON_USE_YN"     : mngUseYn,   /* 관리*/
                "REG_BUTTON_USE_YN"     : regUseYn,   /* 저장*/
                "MDFCN_BUTTON_USE_YN"   : mdfUseYn,   /* 수정*/
                "DEL_BUTTON_USE_YN"     : delUseYn    /* 삭제*/
                };  
}


//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다. 
 * paSaveBtnId   : 저장 버튼 ID
 * paUpdateBtnId : 수정 버튼 ID
 * paDeleteBtnId : 삭제 버튼 ID
 * paInsertBtnId : 등록(신규) 버튼 ID
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    /* 버튼권한 추가 app, 등록, 수정, 삭제, 저장, 기타*/
    setUserBtnAuth(app, "btnInsert", null, null, null, null);    
}
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue( "UNT_TASKWK_SE_CD",  untTaskwk);
    voDsMap.setValue( "UNEART_TYPE_SE_CD", " ");
    //날짜 설정(시작,종료일자)
    voDsMap.setValue( "UNEART_BGNG_YMD",   DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue( "UNEART_END_YMD",    DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    //초기 발굴유형설정 (발굴)
    voDsMap.setValue("UNEART_TYPE_SE_CD", "01");
    
    util.Control.redraw(app, "grpSearch");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {
            //app.lookup("cmb_CASE_TRPR_TYPE_SE_CD").selectItem(0);
            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
   });
}


//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * "조회" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(/* cpr.events.CUIEvent */ e){
//console.log("dscsnUneartList.onBtnSearchClick.e=[" + e + "]");
    
    
    var btnSearch = e.control;
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, ["grdList"], "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    var voDmSearchParam = app.lookup("dmSearch");
    var vbSearchKeyWord = false;
    
    voDmSearchParam.getColumnNames().forEach(function(colNm){
        if(colNm != "strSearchKey"){
            var vsVal = voDmSearchParam.getValue(colNm);
            if(!ValueUtil.isNull(vsVal)){
                vbSearchKeyWord = true;
                return false;
            }
        }               
    });
    
    if(vbSearchKeyWord){
        app.lookup("subList").addRequestData(voDmSearchParam);
        vbSearchKeyWord = false;
    }
    app.lookup("dmSearch").setValue("UNEART_TYPE_SE_CD", "01");
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    app.lookup("dmSearch").reset();
    app.lookup("dmSearch").setValue("UNEART_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("UNEART_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    
    var grdList       = e.control;
    
    
    if(boDtlUser){
        var vnRowData     = grdList.getSelectedRow().getRowData();
        var VoUneartTypeSeCd = util.Grid.getCellValue(app, "grdList", "UNEART_TYPE_SE_CD");
    
        // 상담경로구분코드(01:아웃리치,02:내방상담,03:찾아가는상담,04:전화상담,05:화상상담,06:이메일상담,07:사이버상담(SNS,대화방),08:문자상담(SMS))
        var vsDscsnCoursSeCd = grdList.getCellValue(grdList.getSelectedRowIndex(), "DSCSN_COURS_SE_CD")
        // 연계유형구분코드(01:사례대상자의뢰,02:복지부연계,03:병무청연계,04:교육부연계,05:경찰청연계)
        var vsLinkTypeSeCd   = grdList.getCellValue(grdList.getSelectedRowIndex(), "LINK_TYPE_SE_CD")
        switch(VoUneartTypeSeCd){
            case "01" :           // 01:발굴
    
                // 상담경로구분코드(02:내방상담) 이고 시스템메뉴번호(148:국립청소년디딤센터) 이거나 (150:국립청소년인터넷드림마을) 일 경우
                if ((vsDscsnCoursSeCd == '02') && ((vsSysMenuNo == "148") || (vsSysMenuNo == "150"))) {  // U07:국립청소년디딤센터, U08:국립청소년인터넷드림마을
                
                    var detailUrl     = "app/csems/entranceManage/manageStudent";
                    var detailTitle   = "발굴(드림마을) 상세";
                // 상담경로구분코드(03:찾아가는상담) 이고 시스템메뉴번호(155:청소년상담) 일 경우
                } else if ((vsDscsnCoursSeCd == '03') &&(vsSysMenuNo == "155")) {  // U11:청소년상담
                
                    //var detailUrl     = "app/itgcm/bas/itgcm_sc_bas_042";
                    //var detailTitle   = "상담 회기보";
                    var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
                    var detailTitle   = "발굴(청소년상담) 상세";
                } else {
                          
                    var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
                    var detailTitle   = "발굴상세";
                }
                break;
            default :             // 그외
            
                var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
                var detailTitle   = "발굴상세";
                break;         
        }
    
        // 재조회를 위한 상담번호를 반환
        var vsDscsnNo = grdList.getCellValue(grdList.getSelectedRowIndex(), "DSCSN_NO");
        
        util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        "type" : "READ",
                        "data": vnRowData,
                        "btnUseYn" : btnUseVal
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData,
                    "btnUseYn" : btnUseVal
                });
            }
        });
    }else{
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;        
    }
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 * (발굴유형이 전체일 경우 발굴유형구분값에 따라 각 등록화면으로 이동하는 event.)
 */
function onGrdList1RowDblclick2(e){
    var grdList1 = e.control;
    
    var RowIdx = util.Grid.getIndex(app, "grdList1");
    var Vocmb2 = util.Grid.getCellValue(app, "grdList1", "UNEART_TYPE_SE_CD", RowIdx);
    var vsDscsnCoursSeCd = grdList1.getCellValue(grdList1.getSelectedRowIndex(), "DSCSN_COURS_SE_CD");
    var vnRowData     = grdList1.getSelectedRow().getRowData();
//    console.log("Grid 의 발굴유형 = " + Vocmb2);
    
    switch(Vocmb2){
        case "01" :           // 01:발굴

            // 상담경로구분코드(02:내방상담) 이고 시스템메뉴번호(148:국립청소년디딤센터) 이거나 (150:국립청소년인터넷드림마을) 일 경우
            if ((vsDscsnCoursSeCd == '02') && ((vsSysMenuNo == "148") || (vsSysMenuNo == "150"))) {  // U07:국립청소년디딤센터, U08:국립청소년인터넷드림마을
            
            

                var detailUrl     = "app/csems/entranceManage/manageStudent";
                var detailTitle   = "발굴(드림마을) 상세";
            // 상담경로구분코드(03:찾아가는상담) 이고 시스템메뉴번호(155:청소년상담) 일 경우
            } else if ((vsDscsnCoursSeCd == '03') &&(vsSysMenuNo == "155")) {  // U11:청소년상담
            
                //var detailUrl     = "app/itgcm/bas/itgcm_sc_bas_042";
                //var detailTitle   = "상담 회기보";
                var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
                var detailTitle   = "발굴(청소년상담) 상세";
            } else {
                      
                var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
                var detailTitle   = "발굴 상세";
            }
            
            break;
            
        case "02" :           // 02:아웃리치
        
            var detailUrl     = "app/itgcm/casemng/uneart/dscsnOutrcInsert";
            var detailTitle   = "아웃리치 상세";
            break;
                     
        case "03" :           // 긴급개입
        
            var detailUrl     = "app/itgcm/casemng/uneart/emrgIntrvnInsert";
            var detailTitle   = "긴급개입 상세";
            break;
        
//        default :             // 그외
//        
//            var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
//            var detailTitle   = "발굴 상세";
//            break;         
}

// 재조회를 위한 상담번호를 반환
    var vsDscsnNo = grdList1.getCellValue(grdList1.getSelectedRowIndex(), "DSCSN_NO");
    
    console.log("재조회를 위한 상담번호 :" + vsDscsnNo);
//    var vsDscsnNo1 = grdList1.getCellValue(grdList1.getSelectedRowIndex(), "DSCSN_NO");
//    var vsDscsnNo2 = grdList2.getCellValue(grdList2.getSelectedRowIndex(), "DSCSN_NO");
//    var vsDscsnNo3 = grdList3.getCellValue(grdList3.getSelectedRowIndex(), "DSCSN_NO");
//    var vsDscsnNo4 = grdList4.getCellValue(grdList4.getSelectedRowIndex(), "DSCSN_NO");
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
            });
        }
    });
}

/*
 * "발굴등록" 버튼(btnDscsnUneart)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnUneartClick(e){
    var btnDscsnUneart = e.control;
    var detailUrl     = "app/itgcm/casemng/uneart/dscsnUneartInsert";
    var detailTitle   = "발굴상담등록";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "btnUseYn" : btnUseVal
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "btnUseYn" : btnUseVal
            });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "권한별기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("CONSTT_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("CONSTT_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    });    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var sipb2 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("CONSTT_INST_NO", ""); 
        dmSearch.setValue("CONSTT_INST_NM", "");

    util.Control.redraw(app, "grpSearch");    
}
