/************************************************
 * @파일명 : caseInqList.js
 * @프로그램명 :  
 * @작성자 : You.Chi.Hoon
 * @작성일자: 2022. 5. 20. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.10.26 : Yoo.Chi.Hoon] 10/26 감리 검토요청으로 목록 컬럼명변경 및 검색조건 컬럼명 불일치 항목 visible 처리(태그구분, 서비스실행사업)
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", ""); // 단위업무
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무

var inqButton     = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton     = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton   = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton     = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton     = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부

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
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");

            util.Control.setFocus(app, "ipb2");

            util.Control.redraw(app, "grpData");
            console.log("dmPage = ", app.lookup("dmPage").getDatas());
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    // 조회조건에 사례번호 추가
    var dmSearch = app.lookup("dmSearch");
    var caseMngNoView = dmSearch.getValue("CASE_MNG_NO_VIEW");
    var sCaseMngNo = "";
    var sCaseMngOdrno = "";
    
    if(caseMngNoView.toString().length >= 13){
        if(caseMngNoView.toString().length == 13){
            sCaseMngNo = "CS" + caseMngNoView;
        } else if(caseMngNoView.toString().length == 14){
            sCaseMngNo = "CS" + caseMngNoView.toString().substr(0, 13);
            sCaseMngOdrno = caseMngNoView.toString().substr(13, 1);
        } else if(caseMngNoView.toString().length == 15){ // 사례관리차수가 2자리인 경우도 있다
            sCaseMngNo = "CS" + caseMngNoView.toString().substr(0, 13);
            sCaseMngOdrno = caseMngNoView.toString().substr(13, 2);
        }
        dmSearch.setValue("CASE_MNG_NO", sCaseMngNo);        
        dmSearch.setValue("CASE_MNG_ODRNO", sCaseMngOdrno);
    } else {
        if(!ValueUtil.isNull(caseMngNoView)){
            util.Msg.alert(app, "사례번호를 정확히 입력해 주세요.");
            return false
        }
    }
    
    doList();
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    var initValue = app.getAppProperty("data");
    if(initValue != null && initValue != ""){
        voDsMap.setValue("CASE_PRGRS_STTS_TYPE_SE_CD",initValue.STTS_TYPE_SE_CD);
        voDsMap.setValue("CASE_PRGRS_STTS_SE_CD",initValue.STTS_SE_CD);
    }
    util.Control.redraw(app, "grpSearch");

    var voMainAppIns = app.getRootAppInstance();
    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

    util.Control.setVisible( app, false, ["grp18"] );
    
    if(untTaskwk == "U07"){
         util.Control.setVisible( app, true, ["grp18"] );

         util.Grid.showColumn(app, "grdList", "APRV_YN");
         util.Grid.showColumn(app, "grdList", "APRV_YMD");
         util.Grid.showColumn(app, "grdList", "AUTZR_NM");
    }
    
    if(untTaskwk == "U03"){
        app.lookup("grp24").visible = true;
    } else {
        app.lookup("grp24").visible = false;
    }
    util.Control.redraw(app, "grpSearch");
    
    // 2023-02-21 권한에 따른 버튼 visible 처리
    if(regButton != "Y"){ // 등록 권한 없음
        app.lookup("btnInsert").visible = false;
    }
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        if (pbSuccess) {
            voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
            var dsCasePrgrsSttsSeCd = app.lookup("dsCasePrgrsSttsSeCd");
            //var nRow = dsCasePrgrsSttsSeCd.findFirstRow("CMMNS_CD_VALUE == '10'").getIndex();
            //dsCasePrgrsSttsSeCd.realDeleteRow(nRow);
            dsCasePrgrsSttsSeCd.setFilter("UP_CMMNS_CD_VALUE == '01'");

            // 조회 버튼 클릭
            app.lookup("dsjbpsSeCd").setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
            //doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    
    util.Control.redraw(app, ["comPageIndex1"]);
    

    search();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");

    // 2.검색조건 등록일자 값 셋팅 ( 현재날짜 기준 from 현재날짜 기준 2주전 to 현재날짜)
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"  , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    voDsMap.setValue("SEARCH_GUBN", "01");

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 이전검색 그리드 데이터셋 클리어
    //util.DataSet.clear(app, "dsCaseInqList");
    //app.lookup("comGridTitle").setAppProperty("rowCount", 0);

    util.Control.setFocus(app, "ipb2");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    var vnRowData = grdList.getSelectedRow().getRowData();
    
    util.openMainMenu(app, "app/itgcm/casemng/case/caseRegInsert", "사례관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data" : vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data" : vnRowData
            });
        }
    });
}

/*
 * "사례관리 대상자 등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(/* cpr.events.CMouseEvent */ e){

    /** 
     * @type cpr.controls.Button
     */
    var btnInsert = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/case/caseRegInsert", "사례관리 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(/* cpr.events.CMouseEvent */ e){
    
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb1 = e.control;
    
        /* 2022-03-21 YOO-CHI-HUN */    
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1024, 400, function(e){
        
        var dialog      = e.control;       
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "sipb1", voReturnVal["PVSN_RESRCE_NM"]);            
        }        
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명

            util.Control.redraw(app, "grpSearch");
        }
    });    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){

    var cmb4 = e.control;
    
    /* 2022-05-20 YOO.CHI.HOON */
    var cmb3 = app.lookup("cmb3"); // 대상자상태대분류

    // 대분류 값이 비어있을때는 대분류값을 선택안내 후 소분류 데이터셋을 리셋
    if (cmb3.value == null || cmb3.value == ""){
        util.Msg.alert(app, "대상자상태 대분류가 선택되지 않았습니다.", null, null, "대상자상태소분류");
        util.Control.reset(app, "cmb4");    
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange4(e){

    var cmb3 = e.control;
    
    /* 2022-05-20 YOO.CHI.HOON */
    
    var dsYngbgsSttsLclasSeCd = app.lookup("dsYngbgsSttsLclasSeCd"); // 청소년대분류구분코드 데이터셋
    var dsYngbgsSttsSclasSeCd = app.lookup("dsYngbgsSttsSclasSeCd"); // 청소년상태소분류구분코드 데이터셋
    var cmmnsCdValue   = dsYngbgsSttsLclasSeCd.getColumnData("CMMNS_CD_VALUE");    // 대분류 값 배열
    var upCmmnsCdValue = dsYngbgsSttsSclasSeCd.getColumnData("UP_CMMNS_CD_VALUE"); // 소분류 상위코드컬럼값 배열 
    
    util.Control.setValue(app, "cmb4", "");
    
//        cmmnsCdValue.forEach(function(cdValue, idx) {
//            
//            console.log(cdValue);
//            
//            upCmmnsCdValue.forEach(function(upValue, idx) {
//                
//                console.log(upValue);
//                
//                if (cdValue == upValue){
//                    
//                    util.Control.setEnable(app, true, "cmb4");
//                }else {
//                    
//                    util.Control.setEnable(app, false, "cmb4");
//                }
//            });
//        });
        
        
//        upCmmnsCdValue.forEach(function(upValue, idx) {
//            
//            console.log(upValue);
//            console.log(idx);
//        });
        
//        for (var i = 0; cmmnsCdValue.length; i++){
//            
//            for (var j = 0; upCmmnsCdValue.length; j++){
//                
//                if (cmmnsCdValue == upCmmnsCdValue){
//                    util.Control.setEnable(app, false, "cmb4");
//                }else{
//                    util.Control.setEnable(app, true, "cmb4");
//                }
//            }
//        }
        
        
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){

    /** 
     * @type cpr.controls.ComboBox
     */
    //청소년상태 필터링
    var vsCmbVal  = app.lookup("cmb3").value;
    var vcCmbSub  = app.lookup("cmb4");
    var vsDataSet = app.lookup("dsYngbgsSttsSclasSeCd");
    var cmbFilter = vsDataSet.setFilter("UP_CMMNS_CD_VALUE =="+"'"+vsCmbVal+"'");
    
    if(vsDataSet.getRowCount() == 0) {
        //청소년상태소분류가 0건인 경우 비활성화
        vcCmbSub.enabled = false;
    } else {
        //청소년상태소분류 활성화
        vcCmbSub.enabled = true;
    }
    vcCmbSub.selectItem(0);
}

/*
 * "사례관리 대상자 등록2" 버튼(btnInsert2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsert2Click(e){

    /** 
     * @type cpr.controls.Button
     */
    var btnInsert = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/case/caseRegTestInsert", "사례관리 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
//function onComSearchInput2Search(e){

//    var comSearchInput2 = e.control;
//    var detailUrl = "app/itgcm/bizcmmns/popup/srvcExcnBizListPop";
//    var detailTitle = "서비스실행사업목록";
//    var vsInstTypeSeCd = ""; // 기관유형구분
//    var vsSrvcYr = app.lookup("cmnDaterangePicker1").startDate;
//    if (vsSrvcYr != null){
//        vsSrvcYr = vsSrvcYr.substr(0, 4);
//    } 
//    var voInitValue = {
//        "BIZ_YR": vsSrvcYr
////        "SRVC_BIZ_NO": "",
////        "SRVC_EXCN_BIZ_NO": vsSrvcEscnBizNo,
////        "BIZ_CL_SE_CD": ""
//    };
//
//    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
//
//        var dialog = e.control;
//        var voReturnVal = dialog.returnValue;
//
//        if (!ValueUtil.isNull(voReturnVal)) {
//
//            app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //  서비스실행사업번호
//            app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //  서비스실행사업명
//console.log("rtn :" + voReturnVal["SRVC_EXCN_BIZ_NO"]);            
//            util.Control.redraw(app, "grpSearch");
//        }
//    }, voInitValue);
//    
//}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){

    var sipb1 = e.control;

    var detailUrl   = "app/itgcm/bizcmmns/popup/srvcExcnBizListPop";
    var detailTitle = "서비스실행사업목록";

    var vsInstTypeSeCd = ""; // 기관유형구분
    var vsSrvcYr = app.lookup("cmnDaterangePicker1").startDate;
    if (vsSrvcYr != null){
        vsSrvcYr = vsSrvcYr.substr(0, 4);
    } 
    var voInitValue = {
        "BIZ_YR": vsSrvcYr
    };

    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {

            app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //  서비스실행사업번호
            app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //  서비스실행사업명
            
            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);      
}

/*
 * 서치 인풋에서 value-change 이벤트 발생 시 호출.
 * SearchInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onSipb1ValueChange(e){

    var sipb1 = e.control;

    app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NO", "");
    app.lookup("dmSearch").setValue("SRVC_EXCN_BIZ_NM", "");
}

/*
 * 서치 인풋에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onSipb1Keyup(e){

    var sipb1 = e.control;

    if(e.keyCode == cpr.events.KeyCode.TAB) {
        if(untTaskwk != "U07") {
            app.lookup("sipb1").setNextControl(app.lookup("ipb2"));
        } else {
            app.lookup("sipb1").setNextControl(app.lookup("cmb4"));
        }
    }
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){

    var sipb2 = e.control;

    var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("INST_NO", ""); 
        dmSearch.setValue("INST_NM", "");

    util.Control.redraw(app, "grpSearch");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){

    var sipb2 = e.control;

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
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
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    if(cbx1.value){
        app.lookup("dmSearch").setValue("ORGNL_CASE_MNG_NO", "Y");
    } else {
        app.lookup("dmSearch").setValue("ORGNL_CASE_MNG_NO", "");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    var dsCasePrgrsSttsSeCd = app.lookup("dsCasePrgrsSttsSeCd");
    dsCasePrgrsSttsSeCd.setFilter("UP_CMMNS_CD_VALUE == '" + cmb1.value + "'");
    if(dsCasePrgrsSttsSeCd.getRowCount() == 1){
        app.lookup("cmb13").selectItem(1);
    } else {
        app.lookup("cmb13").selectItem(0);
    }
}
