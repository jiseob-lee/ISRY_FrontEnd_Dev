/************************************************
 * @파일명 : idntfcTrprPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 8. 22. 오전 9:58:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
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
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 *  개인식별목록조회
 */
function doIdntfcList(psStatus) {
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    
    /*개인식별 List 호출 */
    util.Submit.send(app, "subIdntfcList", function(pbSuccess) {
        if (pbSuccess) {
            
            if(psStatus == "save"){
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 개인식별 데이터 저장
 */
function doIndvfcSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subIdntfcSave", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "INF-M000", "저장 되었습니다.");
            
//            // 재조회
              util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");            
             
        } else {
            
            util.Msg.alert(app, "INF-M000", "저장이 되지 않았습니다.");
        }
    });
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
        var vcCmbList = AppUtil.getComponentList(app, "grpSearch", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpSearch", "radiobutton");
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
            util.Control.redraw(app, ["grpSearch","grpData"]);
        }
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
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    fn_callCommCd();
    var voInitValue = app.getHostProperty("initValue");
        
    if(voInitValue){
        
        var voDataSet = app.lookup("dsIdntfcList");
        var voDataMap = app.lookup("dmSearch");

        voDataMap.setValue("TRPR_NM"       , voInitValue["TRPR_NM"]);
        voDataMap.setValue("TRPR_BRTH_YMD" , voInitValue["TRPR_BRTH_YMD"]);
        voDataMap.setValue("SXDC_SE_CD"    , voInitValue["SXDC_SE_CD"]);
        voDataMap.setValue("TRPR_TELNO"    , voInitValue["TRPR_TELNO"]);
        voDataMap.setValue("MBL_TELNO"     , voInitValue["MBL_TELNO"]);
        voDataMap.setValue("EML_ADDR"      , voInitValue["EML_ADDR"]);
        voDataMap.setValue("SNS_SE_CD"     , voInitValue["SNS_SE_CD"]);
        voDataMap.setValue("MSNGR_ID"      , voInitValue["MSNGR_ID"]);
        
        var trprNm       = voDataMap.getBoolean("TRPR_NM");
        var trprBrthYmd  = voDataMap.getBoolean("TRPR_BRTH_YMD");
        var sxdcSeCd     = voDataMap.getBoolean("SXDC_SE_CD");
        var trprTelNo    = voDataMap.getBoolean("TRPR_TELNO");
        var mblTelNo     = voDataMap.getBoolean("MBL_TELNO");
        var emlAddr      = voDataMap.getBoolean("EML_ADDR");
        var snsSeCd      = voDataMap.getBoolean("SNS_SE_CD");
        var msngrId      = voDataMap.getBoolean("MSNGR_ID");

        if (trprNm || trprBrthYmd || sxdcSeCd || trprTelNo || trprTelNo || mblTelNo || emlAddr || snsSeCd || msngrId){
             util.Control.redraw(app, "grpSearch");
        }
        console.log("search");
        doIdntfcList();
    } else {
        app.lookup("appheader").visible = true;
    }
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onGrdIdntfcListRowCheck(e){
    var grdIdntfcList = e.control;
    
    
//    grdIdntfcList.clearAllCheck();
    grdIdntfcList.setCheckRowIndex(e.rowIndex, true);
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var vcGridList      = app.lookup("grdIdntfcList");
    var voDataSet       = app.lookup("dsIdntfcList");
    var voSaveDataSet   = app.lookup("dsIdntfcListSave");
    var voDataMap       = app.lookup("dmSearch");
    
    var vsRowCnt        = vcGridList.getRowCount();
    var vsChkCnt        = vcGridList.getCheckRowIndices();
    var vsCurrRowIdx    = vcGridList.getSelectedRowIndex();
    var vsRadioIdx      = vcGridList.getRadioSelection();
    
    var psTitle = "개인식별";
    // 개인식별 데이타 체크
    if (vsRowCnt == 0) {
        util.Msg.alert(app, "식별대상 목록이 없습니다.", null, function(){}, psTitle);
        return false;
    }
    if (vsChkCnt == null || vsChkCnt.length == 0) {
        util.Msg.alert(app, "식별대상으로 선택할 대상자를 체크가 되지 않았습니다.\n식별대상을 체크 바랍니다.", null, function(){}, psTitle);        
        return false;
    }
    if (vsRadioIdx == -1 || vsRadioIdx == null){
        util.Msg.alert(app,  "식별대상이 선택되지 않았습니다.\n식별대상을 선택 바랍니다.", null, function(){}, psTitle);
        return false;   
    }
    
    var rowIdx         = vcGridList.getSelectedRowIndex();
    var selectRowData  = vcGridList.getDataRow(rowIdx).getRowData();
    var vsTrprInfoNo   = selectRowData["TRPR_INFO_NO"];                  /* 선택한 대상자번호 */   
    
    // 체크된 행이 있는 경우
    if (vsChkCnt.length > 0) {
        
        vsChkCnt.forEach(function(idx) {
            // 선택된 데이터를 저장 데이터 셋 row에 추가
            var vsRowData = voDataSet.getRowData(idx);
            voSaveDataSet.addRowData(vsRowData);
            
            var selectRowData = util.Grid.getDataRow(app, "grdIdntfcList", idx).getRowData(); // rowIdx의 GridRow객체를 반환
        });
    }
       
    util.Msg.confirm(app, "개인식별등록 처리 하시겠습니까?", null, function(){  // 확인버튼시 OkCallbackFn
        
        doIndvfcSave();
        
    }, function(){ // 취소버튼시 CancleCallbackFn 
        
        util.Control.redraw(app, "grpData");
        
    }, psTitle + " 저장확인");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e){
    var comBtnSearch2 = e.control;
    
    var voDataMap = app.lookup("dmSearch");
    var voDataSet       = app.lookup("dsIdntfcList");
        
    voDataMap.reset();
    voDataSet.clear();
    app.lookup("titleIdntfc").rowCount = 0;
    util.Control.redraw(app, "grpSearch");
    util.Control.redraw(app, "grpData");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch2Search(e){
    var comBtnSearch2 = e.control;

    var voDataMap = app.lookup("dmSearch");
    
    // 2022-11-30 검색조건은 현재 3개 필수 검색조건은 제외하시고, 전체 검색조건 기준으로 2건이상 입력되어 있는지 확인
    /*
    var searchArr = [];
    if(voDataMap.getBoolean("TRPR_NM"))       searchArr.push(voDataMap.getValue("TRPR_NM"));
    if(voDataMap.getBoolean("TRPR_BRTH_YMD")) searchArr.push(voDataMap.getValue("TRPR_BRTH_YMD"));
    if(voDataMap.getBoolean("SXDC_SE_CD"))    searchArr.push(voDataMap.getValue("SXDC_SE_CD"));
    if(voDataMap.getBoolean("TRPR_TELNO"))    searchArr.push(voDataMap.getValue("TRPR_TELNO"));
    if(voDataMap.getBoolean("MBL_TELNO"))     searchArr.push(voDataMap.getValue("MBL_TELNO"));
    if(voDataMap.getBoolean("EML_ADDR"))      searchArr.push(voDataMap.getValue("EML_ADDR"));
    if(voDataMap.getBoolean("SNS_SE_CD"))     searchArr.push(voDataMap.getValue("SNS_SE_CD"));
    if(voDataMap.getBoolean("MSNGR_ID"))      searchArr.push(voDataMap.getValue("MSNGR_ID"));
    
    var vnCnt = 0;
    searchArr.forEach(function(each){
    	
    	if(! ValueUtil.isNull(each)){
    	    vnCnt++;
    	}
    });
    
    if(vnCnt < 2){
        util.Msg.alert(app, "검색조건을 최소 2개이상 입력 후 검색을 바랍니다.", null, function(){
        }, "개인식별 대상자정보");
        return false;      
    }else if(vnCnt >= 2){
        doIdntfcList();
    }
    */
    // 2023.08.16 조회 조건 변경. 기존 무작위 2개에서 대상자명, 생년월일, 성별 필수 입력으로 변경.
    var dmSearch = app.lookup("dmSearch");
    var alertMsg = "";
    if(ValueUtil.isNull(app.lookup("dmSearch").getValue("SXDC_SE_CD"))){
        alertMsg = "성별"
    }
    if(ValueUtil.isNull(app.lookup("dmSearch").getValue("TRPR_BRTH_YMD"))){
        alertMsg = "생년월일"
    }
    if(ValueUtil.isNull(app.lookup("dmSearch").getValue("TRPR_NM"))){
        alertMsg = "대상자명"
    }
    
    if(!ValueUtil.isNull(alertMsg)){
        alertMsg = "검색조건의 " + alertMsg + "을 입력하세요."
        util.Msg.alert(app, alertMsg);
        return;
    } else {
        if(app.lookup("dmSearch").getValue("TRPR_BRTH_YMD") == "19000101"){
            util.Msg.alert(app, "검색조건의 생년월일에 '19000101'은 입력 하실 수 없습니다.");
            return;        
        }
        if(app.lookup("dmSearch").getValue("TRPR_NM") == "미확인"){
            util.Msg.alert(app, "검색조건의 대상자명에 '미확인'은 입력 하실 수 없습니다.");
            return;        
        }
        doIdntfcList();    
        
    }
    
}

/*
 * 그리드에서 row-radio-selected 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=radio)이 선택 되었을 때 발생하는 이벤트.
 */
function onGrdIdntfcListRowRadioSelected(e){
    var grdIdntfcList = e.control;
    
    var data = e.row.getRowData();
    var voDmPersonalInfo = app.lookup("dmPersonalInfo");
    
    voDmPersonalInfo.reset();       // 식별대상 변경시 dataMap reset
    voDmPersonalInfo.build(data);   // 선택한 식별대상으로 식별대상 변경
    
// 시스템공통 메서드 사용시 Exception 으로 컬럼명 변경 ( personalInfoService.savePersonalInfo(request, dataRequest);
    voDmPersonalInfo.setValue("FLNM", voDmPersonalInfo.getValue("TRPR_NM")); 
    
}

/*
 * "개인식별" 버튼(btnIndvIdntfcReg2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIndvIdntfcReg2Click(e){
    var btnIndvIdntfcReg2 = e.control;
    
    var vcGridList      = app.lookup("grdIdntfcList");
    var voDataSet       = app.lookup("dsIdntfcList");
    var voSaveDataSet   = app.lookup("dsIdntfcListSave");
    var voDataMap       = app.lookup("dmSearch");
    
    var dmPersonalInfo  = app.lookup("dmPersonalInfo");
    // 개인식별 로우 체크박스 체크 변경 후 다시 개인식별 버튼 클릭시 이전 데이터셋 및 array를 가지고 있어 초기화
    voSaveDataSet.clear();
    
    var vsRowCnt        = vcGridList.getRowCount();
    var vsChkCnt        = vcGridList.getCheckRowIndices();
    var vsCurrRowIdx    = vcGridList.getSelectedRowIndex();
    var vsRadioIdx      = vcGridList.getRadioSelection();
    
    var psTitle = "개인식별";
    // 개인식별 데이타 체크
    if (vsRowCnt == 0) {
        util.Msg.alert(app, "식별대상 목록이 없습니다.", null, function(){}, psTitle);
        return false;
    }
    if (vsChkCnt == null || vsChkCnt.length == 0) {
        util.Msg.alert(app, "선택 한 자료가 없습니다.", null, function(){}, psTitle);        
        return false;
    }
    if (vsRadioIdx == -1 || vsRadioIdx == null){
        util.Msg.alert(app,  "식별기준대상을 선택 바랍니다.", null, function(){}, psTitle);
        return false;   
    }
    
	var equalsCnt = 0;
    vsChkCnt.forEach(function(idx){
    	var chkIdx = "";
    	
    	chkIdx = idx;
    	
    	if (vsRadioIdx == chkIdx){
    	    equalsCnt ++;
    	}
    });
    if (equalsCnt == 0){
        util.Msg.alert(app,  "개인식별 선택한 대상자목록에 식별기준대상이 없습니다.\n확인 후 다시 선택 바랍니다.,", null, function(){}, psTitle);
        return false;          
    }
    
    //var rowIdx         = vcGridList.getSelectedRowIndex();               /* 선택한 row 인덱스*/
    //var selectRowData  = vcGridList.getDataRow(rowIdx).getRowData();     /* 선택한 row 데이터 정보*/
    //var vsTrprInfoNo   = selectRowData["TRPR_INFO_NO"];                  /* 선택한 대상자번호 */   
    
    // 2022-11-28 체크된 행이 1건인경우 개인식별번호가 있으면 채번 취소
    if(vsChkCnt.length == 1){
        /*
        var rowIdx     = vcGridList.getCheckRowIndices()[0];
        if(!ValueUtil.isNull(app.lookup("dsIdntfcList").getValue(rowIdx, "INDV_IDNTFC_NO"))){
            var psTitle = "개인식별번호"; 
            var psMsgId = "선택한 대상자는 개인식별번호가 채번되어있습니다.";
                
            util.Msg.alert(app, psMsgId, null, function(){
                
            }, psTitle);
            return false;     
        }
        */
        // 2023-08-18 체크된 행이 1건인 경우 개인식별번호 채번 안되게 수정
        util.Msg.alert(app, "2건 이상을 선택하셔야 합니다.", null, function(){}, psTitle);
        return false;
    }
    
    // 체크된 행이 있는 경우
    var arrIdntfc = new Array();
    if (vsChkCnt.length > 0) {
        
        vsChkCnt.forEach(function(idx) {
            
            // 개인식별번호를 식별대상목록 체크 후 다른 개인식별번호를 체크시 안내
            var vsIndvCol = voDataSet.getRowData(idx).INDV_IDNTFC_NO;

            if (!ValueUtil.isNull(vsIndvCol)){
                arrIdntfc.push(vsIndvCol);
            }
            
            // 선택된 데이터를 저장 데이터 셋 row에 추가
            var vsRowData = voDataSet.getRowData(idx);
            voSaveDataSet.addRowData(vsRowData);
        });
        
        var bIdnt = true;
        var arrCheckVal = new Array();
        var bIdntMsg = "";
        console.log("arrIdntfc.length = ", arrIdntfc.length);
        if(arrIdntfc.length == 0){
            
        } else {
            if(ValueUtil.isNull(dmPersonalInfo.getValue("INDV_IDNTFC_NO"))){
                util.Msg.alert(app, "식별기준대상의 개인식별번호가 없습니다.", null, function(){}, psTitle);
                return false;
            }
            for(var i = 0; i < arrIdntfc.length; i++){
                var chkIdntfc = arrIdntfc[i];
                if(arrCheckVal.length == 0){
                    arrCheckVal.push(chkIdntfc);
                }
                for(var j = 0; j < arrCheckVal.length; j++){
                    if(chkIdntfc != arrCheckVal[j]){
                        bIdnt = false;
                    }
                }    
            }
            if(!bIdnt){
                bIdntMsg = "서로 다른 개인식별번호가 선택 되었습니다.\n식별기준대상의 개인식별번호로 수정됩니다.\n";
            }
        }
        
        // 2022-11-30 개인식별번호 부여시 대상자명, 생년월일, 성별부분이 동일한지 확인후 만약 동일하지 않으면 "..정보가 동일해야 합니다." 하고 개인식별번호 부여 로직을 태우지않음
        /*
        var tempName   = "";
        var tempBirth  = "";
        var tempGender = "";
        var sameCnt1    = 0;
        var sameCnt2    = 0;
        var sameCnt3    = 0;
        
        var sameInfo1 = "대상자명";
        var sameInfo2 = "생년월일";
        var sameInfo3 = "성별";
        
        var iDuplChkCnt = 0;
        var duplArr = new Array;
        for(var idx = 0; idx < voSaveDataSet.getRowCount(); idx++){
            
            var vnTrprNm       = voSaveDataSet.getRowData(idx).TRPR_NM;
            var vnTrprBirthYmd = voSaveDataSet.getRowData(idx).TRPR_BRTH_YMD;
            var vnSxdcSeCd     = voSaveDataSet.getRowData(idx).SXDC_SE_CD;
            
//            console.log(voSaveDataSet.getRowCount());

            if(idx > 0){
                if(tempName    != vnTrprNm)       sameCnt1++;
                if(tempBirth   != vnTrprBirthYmd) sameCnt2++;
                if(tempGender  != vnSxdcSeCd)     sameCnt3++;
                
                if(sameCnt1 > 0){
                    iDuplChkCnt ++;
                    duplArr.push(sameInfo1);
                }
                if(sameCnt2 > 0){
                    iDuplChkCnt++;
                    duplArr.push(sameInfo2);
                }
                if(sameCnt3 > 0){
                    iDuplChkCnt++;
                    duplArr.push(sameInfo3);
                }
                
            }
            tempName    = vnTrprNm;
            tempBirth   = vnTrprBirthYmd;
            tempGender  = vnSxdcSeCd;
        }
        
        var commMsg1 = ((sameCnt1 > 0) || (sameCnt2 > 0) || (sameCnt3 > 0) ? duplArr : "");
        
        if (iDuplChkCnt > 0) {
            util.Msg.alert(app, commMsg1 + "이 다른 대상자가 선택되었습니다.\n확인후 다시 선택바랍니다.", null, function(){}, "식별대상");   
            return;  
        }
        */
    }

    var confirmMsg = "개인식별등록 처리 하시겠습니까?";
    if(!ValueUtil.isNull(bIdntMsg)){
        confirmMsg = bIdntMsg + confirmMsg;
    }
    util.Msg.confirm(app, confirmMsg, null, function(){  // 확인버튼시 OkCallbackFn
        
        doIndvfcSave();
        
    }, function(){ // 취소버튼시 CancleCallbackFn 
        
        util.Control.redraw(app, "grpData");
        
    }, psTitle + " 저장확인");    
}

/*
 * "선택" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(e){
    var btnUpdate2 = e.control;
    
    var vcGridList      = app.lookup("grdIdntfcList");
    var voDataSet       = app.lookup("dsIdntfcList");
    var voSaveDataSet   = app.lookup("dsIdntfcListSave");
    var voDataMap       = app.lookup("dmSearch");
    
    var vsRowCnt        = vcGridList.getRowCount();
    var vsChkCnt        = vcGridList.getCheckRowIndices();
    var vsCurrRowIdx    = vcGridList.getSelectedRowIndex();
    var vsRadioIdx      = vcGridList.getRadioSelection();
    
    // retrun시 1개 로우만 선택
    if (vsChkCnt.length == 0){
        util.Msg.alert(app, "INF-M000", "선택된 식별 대상자가 없습니다.");
        return false;
    }else if (vsChkCnt.length > 1){
        util.Msg.alert(app, "INF-M000", "식별대상자를 한명만 체크 해주시기 바랍니다.");
        return false;
    }
    
    var rowIdx         = vcGridList.getSelectedRowIndex();
    var rowData        = voDataSet.getRow(rowIdx).getRowData(); // 선택된 인덱스의 row데이터셋 정보 전부 retrun 
    
    app.close(rowData);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    var returnValue = "reload";
    
    app.close();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdIdntfcListCellClick2(e){
    var grdIdntfcList = e.control;
    if(e.cellIndex == 2){ // 식별기준대상 클릭
        var nRow = grdIdntfcList.getRadioSelection(); // 식별기준 대상 선택된 row
        for(var i = 0; i < grdIdntfcList.rowCount; i++){
            if(nRow == i){
                grdIdntfcList.setCheckRowIndex(i, true);
                grdIdntfcList.setCheckColumnEnabled(i, false);                            
            } else {
                grdIdntfcList.setCheckColumnEnabled(i, true);
            }
        }
    }
    
}

/*
 * "개인식별해제" 버튼(btnIndvIdntfcCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIndvIdntfcCancelClick(e){
    var btnIndvIdntfcReg2 = e.control;
    app.lookup("dsTrprInfoNoList").clearData();
    var vcGridList          = app.lookup("grdIdntfcList");
    var voDataSet           = app.lookup("dsIdntfcList");
    var dsTrprInfoNoList    = app.lookup("dsTrprInfoNoList");
    var vsRowCnt            = vcGridList.getRowCount();
    var vsChkCnt            = vcGridList.getCheckRowIndices();
    var psTitle             = "개인식별해제";
    
    // 개인식별 데이타 체크
    if (vsRowCnt == 0) {
        util.Msg.alert(app, "식별대상 목록이 없습니다.", null, function(){}, psTitle);
        return false;
    }
    if (vsChkCnt == null || vsChkCnt.length == 0) {
        util.Msg.alert(app, "선택 한 자료가 없습니다.", null, function(){}, psTitle);        
        return false;
    }
    
    // 체크된 행이 있는 경우
    var indv = true; // row별 개인식별번호 존재 여부 확인
    if (vsChkCnt.length > 0) {
        vsChkCnt.forEach(function(idx) {
            // 개인식별번호를 식별대상목록 체크 후 다른 개인식별번호를 체크시 안내
            var trprInfoNo = voDataSet.getRowData(idx).TRPR_INFO_NO;
            var vsIndvCol  = voDataSet.getRowData(idx).INDV_IDNTFC_NO;
            if(!ValueUtil.isNull(vsIndvCol)){ // 개인식별번호 존재
                indv = false;
            }
            
            var rowData = {"TRPR_INFO_NO" : trprInfoNo};
            dsTrprInfoNoList.addRowData(rowData);
        });
        if(indv){
            util.Msg.alert(app, "개인식별된 대상자가 없습니다.", null, function(){}, psTitle);        
            return false;
        }
    }


    util.Msg.confirm(app, "개인식별을 해제 하시겠습니까?", null, function(){  // 확인버튼시 OkCallbackFn
        
        doIndvfcDel();
        
    }, function(){ // 취소버튼시 CancleCallbackFn 
        
        util.Control.redraw(app, "grpData");
        
    }, psTitle + " 확인");    
}

function doIndvfcDel(){
    util.Submit.send(app, "subIdntfcDel", function(pbSuccess) {
        if (pbSuccess) {
            doIdntfcList();
        }
    })
}