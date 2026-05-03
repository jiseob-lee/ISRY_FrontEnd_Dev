/************************************************
 * @파일명     : dscsnUneartInsert.js
 * @프로그램명 : 발굴 등록 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 5. 27. 오후 5:14:17
 * @수정로그   : 
 * [일자, 수정자] 내용
 * [2022.05.27 : Kwon.Min.Seo] 최초작성 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var vsHour        = moment().format("HHmm");                                // 현재시간(HH:mm)
var trprInfoNo    = null;

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호


var msCrudType    = "READ"; // step에 따른 탭 상태
var vsEryyDscsnNo = "";     // 초기상담번호(ER)

/* 버튼권한 제어*/
var inqUseYn = "";     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = "";     //상세조회버튼사용여부
var regUseYn = "";    //등록버튼사용여부
var mdfUseYn = "";    //수정버튼사용여부
var delUseYn = "";    //삭제버튼사용여부
var mngUseYn = "";    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다

//=================================================================================
// [Function]
//================================================================================= 
/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess){
        if(pbSuccess) {
            
            app.lookup("dmDetail").setValue("TYPE", "u");
            util.Control.redraw(app, "grpData");
            if(psStatus == "save"){
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }

        var dsActnList  = app.lookup("dsActnList");
        var grdActnList = app.lookup("grdActnList");
        
        /* 기타오픈*/
        formRowvibleTrue_fn();
            
        var vsRowCnt    = dsActnList.getRowCount();

        if(vsRowCnt > 0) {

            grdActnList.selectRows(0);
            var vsRowIdx    = app.lookup("grdActnList").getSelectedRowIndex();
                
            var vsTrprInfoNo = util.Grid.getCellValue(app, "grdActnList", "TRPR_INFO_NO", vsRowIdx);    // 대상자정보번호
            app.lookup("dmSearch").setValue("TRPR_INFO_NO", vsTrprInfoNo);

            //상담이력 함수 호출할 위치
            doHstrList();
        }
    });
}

/**
 * 초기상담 이력조회 함수
 */
function doHstrList(){
    util.Submit.send(app, "subHstrList", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 프리폼 내 컬럼 유효성 체크
	if (!util.validate(app, "grpUneart")) return false; //초기상담 정보

	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
            
            util.Msg.alert(app, "INF-M000", "입력하신 내용이 저장 되었습니다.");
            
            // 저장 후 재조회를 위한 초기상담번호(ER))를 반환받는다.
            vsEryyDscsnNo = app.lookup("subSave").getMetadata("ERYY_DSCSN_NO");
            
            // 재조회용 dmDtlParam에 정보 저장
            util.DataMap.setValue(app, "dmSearch", "ERYY_DSCSN_NO", vsEryyDscsnNo);
            
            // 데이터셋 클리어
            app.lookup("dmDetail").reset();     // 상세정보
            app.lookup("dsActnList").revert();  // 대상자목록
            app.lookup("dsHstrList").revert();  // 상담이력
            app.lookup("dmDetail").setValue("UNT_TASKWK_SE_CD", untTaskwk);
            util.Control.redraw(app, "grpData");
            
            // 재조회
            doDetail("save");
            
            // 저장 및 재조회 완료 후 조회상태 변경
            fn_setDtlCrud("READ");
        } else {
            util.Msg.alert(app, "INF-M000", "저장 실패!");
        }
	});
}

/**
 * msCrudType = READ 기타 오픈
 */
function formRowvibleTrue_fn(){
    
    /* 가족구성형태, 주거형태, 가족특성, 보호자정보(대상자관계)*/
    var arr = [['grp_PETBC_SE_CD'   ,'cmb_PETBC_SE_CD'   ,'ipb_PETBC_SE_ETC_CN']
              
              ];    
    for(var idx = 0; idx < arr.length; idx++){
        
        var vcGrdFomLot = app.lookup(arr[idx][0]).getLayout();
        var vcCmbVal = app.lookup(arr[idx][1]).value;    
        if ("99" == vcCmbVal) {
            vcGrdFomLot.setColumnVisible(1, true);
        }    
    }    
}

/** 콤보박스 기타(99) 기타row visible True 
 * @param {String} groupId  // rowVisible 그룹 아이디
 * @param {String} cmbId    // selectionChange 콤보박스 아이디
 * @param {String} ipuId    // 기타입력할 인풋박스 아이디
 */
function formRowVisible_fn(groupId, cmbId, ipuId) {
    
    if(ValueUtil.isNull(groupId)) return;
    if(ValueUtil.isNull(cmbId)) return;
    if(ValueUtil.isNull(ipuId)) return;
    
    /* 2022-11-24 YOO.CHI.HOON 대상자등록화면 검토 및 질의 여가부 (추가)*/
    var vcGrdFomLot = app.lookup(groupId).getLayout();
    var vcCmbVal    = app.lookup(cmbId).value;
    
    /* 기타99 기타내용 입력*/
    if ("99" == vcCmbVal) {
        vcGrdFomLot.setColumnVisible(1, true);
        util.Control.reset(app, ipuId);
        util.Control.setFocus(app, ipuId);
        
    } else {
        vcGrdFomLot.setColumnVisible(1, false);
        util.Control.reset(app, ipuId);
    }
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
    fn_callCommCd();   // 공통코드 조회  (subOnload 호출)
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true,  ["grpData",   "sipb_PIC_NO", "ipb_PIC_NM", "sipb_PIC_INST_NO", "ipb_PIC_INST_NM"]);
        util.Control.setVisible(app,  false, ["btnSave", "btnDelete", "btnRestore"]);     // 저장, 삭제, 취소
        util.Control.setVisible(app,  true,  ["btnClose"]);       // 수정
        util.Control.setVisible(app,  true,  ["btnTrprInsertRead"]);       // 대상자정보
        
        if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnTrprInsert"]);       // 대상자등록
        if(mdfUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnUpdate"]);           // 수정
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            // 데이터셋 클리어
//            app.lookup("dmDetail").clear();         // 상세정보
            app.lookup("dsActnList").clear();       // 대상자목록
            app.lookup("dsHstrList").clear();       // 상담이력
            
            util.Control.setVisible(app,  false, ["btnTrprInsertRead"]);       // 대상자정보            
            util.Control.setVisible(app,  false, ["btnUpdate", "btnDelete", "btnRestore"]);     // 수정, 삭제, 취소
            
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnSave"]);              // 저장
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnTrprInsert"]);        // 대상자등록
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnTrprInsert"]);        // 대상자등록            
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnSave",   "btnRestore"]);                          // 저장, 취소
            util.Control.setVisible(app,  false, ["btnUpdate", "btnDelete", "btnList", "btnClose"]);    // 수정, 삭제, 목록, 닫기
            util.Control.setVisible(app,  true, ["btnTrprInsertRead"]); // 대상자정보
        }
        
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setReadOnly(app, true,  ["sipb_PIC_NO", "ipb_PIC_NM", "sipb_PIC_INST_NO", "ipb_PIC_INST_NM"]);
    }
    
    util.Control.redraw(app, "grpData");
}

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
        /* 공통코드 미지원 필터(삭제, 미지원)*/ 
        /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
        var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
        var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0"; 
        
        for (var idx = 0; idx < vcCmbList.length; idx++){
            
            var vcCmbId    = vcCmbList[idx].id;
            var vcCmbCtrol = app.lookup(vcCmbId);
            
            var cmbFbl  = vcCmbCtrol.fieldLabel;
            var cmbText = vcCmbCtrol.text;
    
             /* 코드필터*/
            if(vcCmbId != "" && vcCmbId != null){
                 vcCmbCtrol.filterExp = filterExp;
            }   
        }          
        for (var idx = 0; idx < vcRdoList.length; idx++){
            
            var vcRdoId    = vcRdoList[idx].id;
            var vcRdoCtrol = app.lookup(vcRdoId);
            
            var rdoFbl  = vcRdoCtrol.fieldLabel;
            var rdoText = vcRdoCtrol.text;
    
             /* 코드필터*/
            if(vcRdoId != "" && vcRdoId != null){
                 vcRdoCtrol.filterExp = filterExp;
            }   
        }            
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            //util.Control.redraw(app, "grpSearch");
            util.Control.redraw(app, "grpData");
        }
    });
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
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종 추가*/
    if(e.property == "btnUseYn"){
        inqUseYn = e.newValue["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
        dtlUseYn = e.newValue["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
        mngUseYn = e.newValue["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
        regUseYn = e.newValue["REG_BUTTON_USE_YN"];         //등록버튼사용여부
        mdfUseYn = e.newValue["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
        delUseYn = e.newValue["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부
    }    
    
    if (e.property == "type") {
    
        if (e.newValue == "READ") {

            msCrudType = "READ";
            
        } else if (e.newValue == "CREATE") {
            
            msCrudType = "CREATE";            
            
            app.lookup("dmDetail").setValue("CONSTT_NO", enfsnNo);
            app.lookup("dmDetail").setValue("CONSTT_NM", userNm);
            app.lookup("dmDetail").setValue("CONSTT_INST_NO", instNo);
            app.lookup("dmDetail").setValue("CONSTT_INST_NM", instNm);
            
            app.lookup("dmDetail").setValue("TYPE", "i");
            app.lookup("dmDetail").setValue("DSCSN_YMD", vsToday);
            app.lookup("dmDetail").setValue("DSCSN_BGNG_HR", vsHour);
            app.lookup("dmDetail").setValue("UNT_TASKWK_SE_CD", untTaskwk);            
            
        }
    } else if (e.property == "data") {
        
        app.lookup("dmSearch").build(e.newValue);
        msCrudType = "READ";    
        // 발굴목록(부모) 화면에서 파라메터 넘겨준 갓 셋팅(DSCSN_NO => ERYY_DSCSN_NO)
        var vcDscsnNo = app.lookup("dmSearch").getValue("DSCSN_NO");
        app.lookup("dmSearch").setValue("ERYY_DSCSN_NO", vcDscsnNo);
        
        // 상세조회
        doDetail();
    }
    fn_setDtlCrud(msCrudType);
    util.Control.setFocus(app, "cmb_DSCSN_COURS_SE_CD"); 
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    
    var btnSave = e.control;
    
 // 미지원/삭제 코드 선택 확인
     var bFlag = true;
     var sMsg  = "";
 
     var comList = AppUtil.getComponentList(app, "grpData", "combobox");
     for(var i=0; i<comList.length; i++) {
         var comObj = comList[i];
 
         var sText       = comObj.text;
         var sFiledLabel = comObj.fieldLabel;
 
         if(comObj.enabled && !comObj.readonly) {
             if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                 bFlag = false;
 
                 if(ValueUtil.isNull(sMsg)) {
                     sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 } else {
                     sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                 }
             }
         }
     }
     
     comList = AppUtil.getComponentList(app, "grpData", "radiobutton");
     for(var i=0; i<comList.length; i++) {
         var comObj = comList[i];
 
         var sText       = comObj.text;
         var sFiledLabel = comObj.fieldLabel;
 
         if(comObj.enabled && !comObj.readonly) {
             if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                 bFlag = false;
 
                 if(ValueUtil.isNull(sMsg)) {
                     sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 } else {
                     sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                 }
             }
         }
     }
 
     if(!bFlag) {
         util.Msg.alert(app, sMsg);
         return false;
     }   
    
    
    if (!util.validate(app, "cmb_DSCSN_COURS_SE_CD"))  return false;            /* 상담경로구분*/
    if (!util.validate(app, "dti_DSCSN_YMD"))  return false;                    /* 상담일자*/
    if (!util.validate(app, "sipb_CONSTT_INST_NM"))  return false;              /* 상담자명*/
    if (!util.validate(app, "ipb_DSCSN_TTL_NM"))  return false;                 /* 상담제목*/
    if (!util.validate(app, "cmnAutoHeightTextarea1"))  return false;                     /* 상담내용*/
    
    // 2022-10-08 YOO.CHI.HOON - 단위테스트 점검으로 추가 (동일한 대상자가 있을시 안내)
    var vodsActnList    = app.lookup("dsActnList");
    var pnRowIndex1     = util.Grid.getIndex(app, "grdActnList");
    var vcTrprInfoNo    = util.Grid.getCellValue(app, "grdActnList", "TRPR_INFO_NO", pnRowIndex1);
    
    if (!util.validate(app, "grdActnList"))  return false;      // 대상자 추가
    if (vcTrprInfoNo == null && vcTrprInfoNo == "" && vcTrprInfoNo.length < 0 && pnRowIndex1 < 0) {
        var psTitle = "대상자";
        var psMsgId = "대상자가 선택되지 않았습니다.\n대상자를 조회하여 선택 하시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        return false;
    }else {
        var voDataSet1       = app.lookup("dsActnList");
        var voTrprInfoNo     = voDataSet1.getColumnData("TRPR_INFO_NO");
        
        for (var i = 0; i < voTrprInfoNo.length; i++){
            var dupChkCnt = 0;
            for (var j = 0; j < voTrprInfoNo.length; j++){
                
                if (voTrprInfoNo[i] == voTrprInfoNo[j]) dupChkCnt ++;
            }
            if (dupChkCnt > 1) {
                break;
            }
        }
        if (dupChkCnt > 1){
            var psMsgId = "동일한 대상자가 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
            var psTitle = "대상자 목록";
            util.Msg.alert(app, psMsgId, null, function(){
                util.Control.setFocus(app, "sipb1");
            }, psTitle);
            return false;         
        }           
    }
    
    /* 2023-07-11 박정식팀장 전달(옵셔널선택 대상자)*/
//    var dsActnList = app.lookup("dsActnList");
//    if(dsActnList.getRowCount() == 0) {
//        util.Msg.alert(app, "등록된 대상자가 없습니다\n대상자를 등록 바랍니다.");
//        return false;
//    } else {
//        if(dsActnList.getRowCount() == dsActnList.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
//            util.Msg.alert(app, "상담등록될 대상자가 없습니다\n대상자를 등록 바랍니다.");
//            return false;
//        }            
//    }
    
    util.Msg.confirm(app, "CRM-M001", null, function(){       
            // 저장 하시겠습니까?
            doSave();       // 상세저장
        }, function(){
            
        }, "발굴상담 저장");

}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function(){

        // 삭제 하시겠습니까?
        app.lookup("dmDetail").setValue("TYPE", "d");
        //util.DataSet.setValue(app, "dmDetail", 0, "TYPE", "DELETE");
        
        doSave();       // 상세저장
    }, function(){
        
    }, "삭제확인");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    // 상세조회
    doDetail();    
    fn_setDtlCrud("READ");

//    app.lookup("dmDetail").reset();
//    app.lookup("dsActnList").revert();
//    app.lookup("dsHstrList").revert();
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    
    var btnClose = e.control;
    
    /* 2022-12-06 YOO.CHI.HOON 
     * 1. 팝업
        ==> 닫기버튼 추가. 닫기버튼의 위치는 팝업 하단 맨 오른쪽
       2. 목록에서 등록 및 상세 탭
        ==> 목록에서 등록 및 상세탭으로 들어갈시 같은 탭에서 동작하는건 오른쪽 맨 하단에 목록 버튼 추가
        ==> 등록 및 상세탭이 별도로 열리는 화면은 닫기버튼을 화면 하단 맨 오른쪽 위치
     */
    if(app.getRootAppInstance().hasAppMethod("getMenuPath")){
            var voMenuInfo = util.Auth.getMenuInfo(app);
        
            var vsCallPage = voMenuInfo.get("URL_ADDR");
            
            vsCallPage = vsCallPage.replace(".clx", "");
            
            var mdiCn = app.getRootAppInstance().lookup("mdiCn");
            var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
            mdiCn.close(vcFindItem);
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_CONSTT_INST_NMClick(e){
    var sipb_CONSTT_INST_NM = e.control;

    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "상담자 조회";
    var width       = 940;
    var height      = 660;
    
    var vsConsttnm        = app.lookup("dmDetail").getValue("CONSTT_NM");  // 접수담당자명
    var vsConsttInstNm    = app.lookup("dmDetail").getValue("CONSTT_INST_NM"); // 접수기관명
    var voInitValue = { "FLNM"   : vsConsttnm,
                        "INST_NM": vsConsttInstNm };
    var initValue   = {"LINK_UNT_TASKWK_SE_CD" : untTaskwk};
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            app.lookup("dmDetail").setValue("CONSTT_NO"     , voReturnVal.getValue("MEMBER_NO")); // 담당자번호
            app.lookup("dmDetail").setValue("CONSTT_NM"     , voReturnVal.getValue("FLNM"));      // 담당자명
            app.lookup("dmDetail").setValue("CONSTT_INST_NO", voReturnVal.getValue("INST_NO"));   // 담당기관번호
            app.lookup("dmDetail").setValue("CONSTT_INST_NM", voReturnVal.getValue("INST_NM"));   // 담당기관명
            
            util.Control.redraw(app, "grpUneart");
        }
    }, initValue);       
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_CONSTT_INST_NMClear(e){
    var sipb_CONSTT_INST_NM = e.control;
    
        app.lookup("dmDetail").setValue("CONSTT_NO"     , "");      // 담당자번호
        app.lookup("dmDetail").setValue("CONSTT_NM"     , "");      // 담당자명
        app.lookup("dmDetail").setValue("CONSTT_INST_NO", "");       // 담당기관번호
        app.lookup("dmDetail").setValue("CONSTT_INST_NM", "");       // 담당기관명
        
        util.Control.redraw(app, "grpUneart");    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RQST_TRGT_INST_NOClick(e){
    var sipb_RCPT_RQST_COURS_SE_NM = e.control;

    var detailUrl      = "app/itgcms/syscmmn/popup/OrganizationView";
    var detailTitle    = "의뢰대상기관 조회";
    
    var vsInstTypeSeCd  = "";              // 기관유형구분
    var vsInstNm        = app.lookup("dmDetail").getValue("RQST_TRGT_INST_NM");    // 기관명
    
    var voInitValue     = {"LINK_UNT_TASKWK_SE_CD" : untTaskwk
                          };
    
    util.Dialog.open(app, detailUrl, detailTitle, 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            app.lookup("dmDetail").setValue("RQST_TRGT_INST_NO", voReturnVal.getValue("INST_NO"));   // 기관번호
            app.lookup("dmDetail").setValue("RQST_TRGT_INST_NM", voReturnVal.getValue("INST_NM"));   // 기관명
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);      
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RQST_TRGT_INST_NOClear(e){
    var sipb_RCPT_RQST_COURS_SE_NM = e.control;
    
    app.lookup("dmDetail").setValue("RQST_TRGT_INST_NO", "");   // 기관번호
    app.lookup("dmDetail").setValue("RQST_TRGT_INST_NM", "");   // 기관명
    util.Control.redraw(app, "grpData");    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var detailTitle = "대상자정보 조회";
    
    var vsTrprInfoNo = app.lookup("dmDetail").getValue("TRPR_INFO_NO"); // 대상자정보번호
    var vsTrprNm     = app.lookup("dmDetail").getValue("TRPR_NM");      // 대상자명
    var vsChkCd      = 1;                                               // 체크코드
    var vsMblTelno   = "";                                              // 휴대전화번호
    var vsTrptTelno  = "";                                              // 전화번호
    var vsEmlAddr    = "";                                              // 이메일
    var vsBrthYmd    = "";
    var vsSxdcSeCd   = "";
    var vsUntTaskwk  = untTaskwk;
    
    var voInitValue     = {"TRPR_INFO_NO"   : vsTrprInfoNo
                          ,"TRPR_NM"        : vsTrprNm 
                          ,"CHK_CD"         : vsChkCd
                          ,"MBL_TELNO"      : vsMblTelno
                          ,"TRPR_TELNO"     : vsTrptTelno
                          ,"TRPR_BRTH_YMD"  : vsBrthYmd
                          ,"SXDC_SE_CD"     : vsSxdcSeCd
                          ,"EML_ADDR"       : vsEmlAddr
                          ,"UNT_TASKWK"     : vsUntTaskwk };

    util.Dialog.open(app, detailUrl, detailTitle, 1380, 600, function(e) {
        
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        var selectGridIdx = app.lookup("grdActnList").getSelectedRowIndex();
        
        if(!ValueUtil.isNull(voReturnVal)){
              util.Grid.setCellValue(app, "grdActnList", "TRPR_INFO_NO"           , voReturnVal["TRPR_INFO_NO"]          , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "TRPR_NM"                , voReturnVal["TRPR_NM"]               , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "SXDC_SE_CD"             , voReturnVal["SXDC_SE_CD"]            , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "BRTH_YMD"               , voReturnVal["TRPR_BRTH_YMD"]         , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "CASE_TRPR_TYPE_SE_CD"   , voReturnVal["CASE_TRPR_TYPE_SE_CD"]  , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "RCPT_RQST_COURS_SE_CD"  , voReturnVal["RCPT_RQST_COURS_SE_CD"] , selectGridIdx, false);   
              util.Grid.setCellValue(app, "grdActnList", "TRPR_TELNO"             , voReturnVal["TRPR_TELNO"]            , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "MBL_TELNO"              , voReturnVal["MBL_TELNO"]             , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "EML_ADDR"               , voReturnVal["EML_ADDR"]              , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "SNS_SE_CD"              , voReturnVal["SNS_SE_CD"]             , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "MSNGR_ID"               , voReturnVal["MSNGR_ID"]              , selectGridIdx, false);  
              util.Grid.setCellValue(app, "grdActnList", "CASE_MNG_SE_CD"         , voReturnVal["CASE_MNG_SE_CD"]        , selectGridIdx, false); 
          }  
            util.Control.redraw(app, "grpData");
            
    }, voInitValue);      
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb1Clear(e){
    var sipb1 = e.control;
    
    var selectGridIdx = app.lookup("grdActnList").getSelectedRowIndex();
    util.Grid.deleteRow(app, "grdActnList", selectGridIdx);
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){
    var sipb1 = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var detailTitle = "대상자정보 조회";
    
    util.Dialog.open(app, detailUrl, detailTitle, 1280, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        var grdActnList = app.lookup("grdActnList");
        var Idx = util.Grid.getIndex(app, "grdActnList");
        
        if(!ValueUtil.isNull(voReturnVal)){
            var dsActnList = app.lookup("dsActnList");
            var selIdx = util.Grid.getIndex(app, "grdActnList");
//          var grdActnList = app.lookup("grdActnList");

                        
            

            dsActnList.setValue( selIdx ,"TRPR_INFO_NO",  voReturnVal["TRPR_INFO_NO"]);     // 대상자번호
            dsActnList.setValue( selIdx ,"TRPR_NM",       voReturnVal["TRPR_NM"]);          // 대상자명
            dsActnList.setValue( selIdx ,"SXDC_SE_CD",    voReturnVal["SXDC_SE_CD"]);       // 성별
            dsActnList.setValue( selIdx ,"BRTH_YMD",      voReturnVal["BRTH_YMD"]);    // 생년월일
            dsActnList.setValue( selIdx ,"ACBG_SE_CD",    voReturnVal["ACBG_SE_CD"]);       // 학력구분코드
            
            util.Control.redraw(app, "grdActnList");
            
        }
        

    });
}

/*
 * "대상자정보등록" 버튼(btnTrprInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertClick(e){
    var btnTrprInsert = e.control;
    
    var detailUrl         = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile       = "대상자 등록"
    var type              = "CREATE";  // 화면속성 설정 
    var sCaseTrprTypeSeCd = "10"; // 사례대상자유형구분코드 10(발굴상담대상자)
    var voInitValue      = {"type" : type,
                            "CASE_TRPR_TYPE_SE_CD" : sCaseTrprTypeSeCd
                           };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
            
            util.Control.setValue(app, "ipb_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            util.Control.setValue(app, "ipb_TRPR_NM", voReturnVal["TRPR_NM"]);
            util.Control.setValue(app, "rdb_SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);
            util.Control.setValue(app, "ipb_PRTCR_NM", voReturnVal["PRTCR_NM"]);
            util.Control.setValue(app, "dti_TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);
        }
        
    }, voInitValue);
}

/*
 * "대상자정보" 버튼(btnTrprInsertRead)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertReadClick(e){
    var btnTrprInsertRead = e.control;
    
    var voDataMap = app.lookup("dmSearch");
    if(! voDataMap.getBoolean("TRPR_INFO_NO")){
        
        var psTitle = "대상자정보";
        var psMsgId = "확인할 대상자를 대상자 목록에서 선택 후 대상자정보를 확인 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            
        }, psTitle);
        return false;
    }      
    
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "READ_ONLY";  // 화면속성 설정 
    var voInitValue   = {"type" : type,
                         "TRPR_INFO_NO" : voDataMap.getValue("TRPR_INFO_NO")
                        };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
            
            util.Control.setValue(app, "ipb_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            util.Control.setValue(app, "ipb_TRPR_NM", voReturnVal["TRPR_NM"]);
            util.Control.setValue(app, "rdb_SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);
            util.Control.setValue(app, "ipb_PRTCR_NM", voReturnVal["PRTCR_NM"]);
            util.Control.setValue(app, "dti_TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);
        }
        
    }, voInitValue);    
}




/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdActnListCellClick(e){
    var grdActnList  = e.control;
    
    var vnRowData    = grdActnList.getSelectedRow().getRowData();
    var vsTrprInfoNo = grdActnList.getCellValue(grdActnList.getSelectedRowIndex(), "TRPR_INFO_NO")  // 대상자정보번호
    app.lookup("dmSearch").setValue("TRPR_INFO_NO", vsTrprInfoNo);
    
    var sStatus = app.lookup("dmDetail").getValue("TYPE");
    
    if (sStatus == "READ" || msCrudType == "READ"){
        
        //상담이력 함수 호출할 위치
        doHstrList();
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_RUAW_LVING_PLACE_SE_CDSelectionChange(e){
    var cmb_RUAW_LVING_PLACE_SE_CD = e.control;
    
    var pnRowIndex  = util.Grid.getIndex(app, "grdActnList");
    var vcLv1CmbVal = util.Grid.getCellValue(app, "grdActnList", "RUAW_LVING_PLACE_SE_CD", pnRowIndex);
    
    if (vcLv1CmbVal == '99'){
        util.Grid.setFocusColumn(app, "grdActnList", "RUAW_LVING_PLACE_ETC_CN", pnRowIndex);
    }else{
        util.Grid.setCellValue(app, "grdActnList", "RUAW_LVING_PLACE_ETC_CN", "", pnRowIndex);
    }
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb_RUAW_LVING_PLACE_ETC_CNBlur(e){
    var ipb_RUAW_LVING_PLACE_ETC_CN = e.control;
    
    var pnRowIndex  = util.Grid.getIndex(app, "grdActnList");
    var vcLv1CmbVal = util.Grid.getCellValue(app, "grdActnList", "RUAW_LVING_PLACE_SE_CD", pnRowIndex);
    var vcLv2CmbVal = util.Grid.getCellValue(app, "grdActnList", "RUAW_LVING_PLACE_ETC_CN", pnRowIndex);
    
    if (vcLv1CmbVal == '99'){
        if (ValueUtil.isNull(vcLv2CmbVal)){
            util.Msg.alert(app, "기타 생활장소를 입력 바랍니다.", null, function(){
                util.Grid.setFocusColumn(app, "grdActnList", "RUAW_LVING_PLACE_ETC_CN", pnRowIndex);
            }, "기타 생활장소");
            return false;
        }
    }else{
        util.Grid.setCellValue(app, "grdActnList", "RUAW_LVING_PLACE_ETC_CN", "", pnRowIndex);
        return true;
    }    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_DSCSN_PRCS_HISTB_SE_CDSelectionChange(e){
    var cmb_DSCSN_PRCS_HISTB_SE_CD = e.control;
    
    formRowVisible_fn("grp_DSCSN_PRCS_HISTB_SE_CD", "cmb_DSCSN_PRCS_HISTB_SE_CD", "ipb_DSCSN_PRCS_HISTB_ETC_CN");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_DSCSN_COURS_SE_CDSelectionChange(e){
    var cmb_DSCSN_COURS_SE_CD = e.control;
        
    /* 2022-12-14 
     * 학교밖청소년지원센터   DRMGS_UT_001        발굴상담-내방상담 선택시->오프라인 상담 자동선택 되도록
     */
    
//    switch(newVal){
//        
//        case "01" :
//            app.lookup("dmDetail").setValue("UNEART_MKCTT_MTHD_SE_CD", "02");
//            util.Control.setReadOnly(app, true, "cmb_UNEART_MKCTT_MTHD_SE_CD");
//            break;
//        default :
//            app.lookup("dmDetail").setValue("UNEART_MKCTT_MTHD_SE_CD", null);
//            util.Control.setReadOnly(app, false, "cmb_UNEART_MKCTT_MTHD_SE_CD");
//            break;
//    }
//    app.lookup("cmb_UNEART_MKCTT_MTHD_SE_CD").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PETBC_SE_CDSelectionChange(e){
    var cmb_PETBC_SE_CD = e.control;
    
    formRowVisible_fn('grp_PETBC_SE_CD','cmb_PETBC_SE_CD','ipb_PETBC_SE_ETC_CN');
    
}


