/************************************************
 * @파일명 : pensnCrft.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 8. 12. 오후 3:12:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var isSave = false;
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doCreateList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            //입소추가를 위해 저장
            app.lookup("grd1").deleteColumn(0);
            var dsList = app.lookup("dsList");
            var dmRenu = app.lookup("dmRenu");
            dmRenu.setValue("INST_NO", dsList.getValue(0, "INST_NO"));
            dmRenu.setValue("AGEA_CND_YN", dsList.getValue(0, "AGEA_CND_YN"));
            dmRenu.setValue("YR_CND_YN", dsList.getValue(0, "YR_CND_YN"));
            dmRenu.setValue("CTNUTN_ENTRNC_YN", dsList.getValue(0, "CTNUTN_ENTRNC_YN"));
            
            dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            util.Control.setReadOnly(app, false, ["grp4"]);
            
            util.Control.redraw(app, "grpData");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var voDsList = app.lookup("dsList");
            var voDmDtlParam = app.lookup("dmRenu");
            
            voDmDtlParam.clear();
            voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voDsList.getValue(0, "CRTF_ISSU_MNG_NO"));
            voDmDtlParam.setValue("CRTF_SE_CD", voDsList.getValue(0, "CRTF_SE_CD"));
            
            //저장 후 상세화면으로 조회
            doRedraw();
        }
    });
}

// 리스트목록 및 저장시 상세화면 호출
function selectDtlList(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmRenu");
    
    var voInitValue = app.getHostProperty("initValue");
    
    voDmDtlParam.clear();
    voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voInitValue["CRTF_ISSU_MNG_NO"]);
    voDmDtlParam.setValue("CRTF_SE_CD", voInitValue["CRTF_SE_CD"]);
    
    app.lookup("grp5").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    app.lookup("grp3").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    
    //상세 조회 서브미션
    doRedraw();
}

//상세조회 서브미션
function doRedraw(psStatus) {
    util.Submit.send(app, "subRedraw", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsDetail = app.lookup("dsDetailInfo");
            app.lookup("grd1").deleteColumn(0);
            
            setDtlCrud("READ");
            
            util.Control.redraw(app, "grpData");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
        }
    });
}

//사용용도, 제출처 수정
function doUpdate(pbStatus){
    
    util.Submit.send(app, "subUpdate", function(pbSuccess){
        if(pbSuccess){
            
            doRedraw();
            setDtlCrud("READ");
            isSave = true;
        }   
    });
}

/**
 * 입소기간 구하기(년 월 일)
 * @param startDate, endDate (시작일자, 종료일자) 년 월 일을 넘김
 */
function getEntrncPrd(bgngYmd, trmnYmd) {
    
    var strDate = new Date(bgngYmd.substring(0,4), bgngYmd.substring(4,6), bgngYmd.substring(6,8));
    var endDate = new Date(trmnYmd.substring(0,4), trmnYmd.substring(4,6), trmnYmd.substring(6,8));
    
    var currDay = 24 * 60 * 60 * 1000; // 시 * 분 * 초 * 밀리세컨
    var currMonth = currDay * 30; //월
    var currYear = currMonth * 12; //년

    var diff = endDate.getTime() - strDate.getTime() + currDay; //milliseconds
    
    var yy = parseInt(diff/currYear);
    var mm = parseInt(diff/currMonth) % 12;
    var dd = parseInt(diff/currDay) - (yy * 365 + mm * 30);

    return { PRD_YR : yy,
             PRD_MM : mm,
             PRD_DD : dd,
            };     
}
    

/**
 * 조건  조건 check
 * @param 
 */
function checkSave(){
    var rowCount = app.lookup("grd1").getRowCount();
    var dsList = app.lookup("dsList");
//    var dmRenu = app.lookup("dmRenu");
    
    if (ValueUtil.isNull(app.lookup("sipb6").value)) {
        util.Msg.alert(app, "WRN-M001", "대상자 선택", function() {}, "경고");
        return false;        
    }
    
    if (rowCount == 0) {
        util.Msg.alert(app, "WRN-M001", "입소내역 선택", function() {}, "경고");
        return false;        
    }
    
    if (ValueUtil.isNull(app.lookup("ipb1").value)) {
        util.Msg.alert(app, "WRN-M001", "사용용도", function() {}, "경고");
        return false;
    }
    
    if (ValueUtil.isNull(app.lookup("ipb2").value)) {
        util.Msg.alert(app, "WRN-M001", "제출처", function() {}, "경고");
        return false;
    }    

    //입소내역 check
    for (var idx = 0; idx < rowCount; idx++) {
        if (ValueUtil.isNull(dsList.getValue(idx, "PENSN_INST_NM"))) {
            util.Msg.alert(app, "WRN-M001", "쉼터명", function() {}, "경고");
            return false;
        }

        if (ValueUtil.isNull(dsList.getValue(idx, "CASE_BGNG_YMD"))) {
            util.Msg.alert(app, "WRN-M001", "입소일", function() {}, "경고");
            return false;
        }

        if (ValueUtil.isNull(dsList.getValue(idx, "CASE_BGNG_YMD"))) {
            util.Msg.alert(app, "WRN-M001", "퇴소일", function() {}, "경고");
            return false;
        }
        
        if (dsList.getValue(idx, "CASE_BGNG_YMD") > dsList.getValue(idx, "CASE_TRMN_YMD")) {
            util.Msg.alert(app, "WRN-M001", "입소일", function() {}, "경고");
            return false;
        }
    }
    
    return true;
    
}


/**
 * 자립지원수당 조건 check
 * @param 
 */
function checkSlfrlPensn(){

    var dsList = app.lookup("dsList");
    
    var maxTrmnYmd = dsList.getMax("CASE_TRMN_YMD"); //최근퇴소일자
    var minBgngYmd = dsList.getMax("CASE_BGNG_YMD"); //입소일자
    
    var endDate = new Date(maxTrmnYmd.substring(0,4), maxTrmnYmd.substring(4,6), maxTrmnYmd.substring(6,8));
    endDate.setFullYear(endDate.getFullYear() - 3); //최근퇴소일자 - 3년
    var strDate = dateToString(endDate);  //date -> string 변환

    dsList.setSort("CASE_BGNG_YMD");  //입소일자로 sorting
    var succYear = ValueUtil.fixNumber(0);
    var succMonth = ValueUtil.fixNumber(0);
    var succDay = ValueUtil.fixNumber(0);
    var sumYear = ValueUtil.fixNumber(0);
    var sumMonth = ValueUtil.fixNumber(0);
    var sumDay = ValueUtil.fixNumber(0);
    
    //시작일자, 종료일자, 쉼터, 연속여부
    for (var i = 0; i < dsList.getRowCount(); i++){
        var bgngYmd = ""; //입소일자
        var trmnYmd = ""; //퇴소일자
        var succYn = "" ; //연속여부

        //입소일자
        if (dsList.getValue(i, "CASE_BGNG_YMD") <= strDate){
             bgngYmd = strDate;
        } else {
            bgngYmd = dsList.getValue(i, "CASE_BGNG_YMD");
        }

        var diffAfterDays = 0;
        if (i + 1 == dsList.getRowCount()) {
            diffAfterDays = 10; //마지막 행은 그행의 종료일자
        } else {
            diffAfterDays = moment(dsList.getValue(i+1, "CASE_BGNG_YMD")).diff(moment(dsList.getValue(i, "CASE_TRMN_YMD")), 'days');
        }
        
        if (diffAfterDays < -1  ) {
            util.Msg.alert(app, "WRN-M009", ["퇴소일", "이후 입소일"], function() {}, "경고");
            return false;
        }

        //7일이내
        if (diffAfterDays <= 7) {
             trmnYmd = dsList.getValue(i+1, "CASE_BGNG_YMD");
        } else {
            trmnYmd = dsList.getValue(i, "CASE_TRMN_YMD");
        }


        var diffBeforeDays = 0;
        if (i > 0) {
            diffBeforeDays = moment(dsList.getValue(i, "CASE_BGNG_YMD")).diff(moment(dsList.getValue(i-1, "CASE_TRMN_YMD")), 'days');
        }
        
        //연속여부
        if (diffBeforeDays <= 7) {
             succYn = "Y";
        } else {
             succYn = "N";
        }

        var rtnVal = getEntrncPrd(bgngYmd, trmnYmd);
        
        dsList.setValue(i, "ENTSC_PRD_YR", rtnVal["PRD_YR"]);
        dsList.setValue(i, "ENTSC_PRD_MM", rtnVal["PRD_MM"]);
        dsList.setValue(i, "ENTSC_PRD_DD", rtnVal["PRD_DD"]);

        if (succYn == "N") {
            succYear = ValueUtil.fixNumber(0);
            succMonth = ValueUtil.fixNumber(0);
            succDay = ValueUtil.fixNumber(0);
        }

        succYear += ValueUtil.fixNumber(dsList.getValue(i, "ENTSC_PRD_YR"));
        sumYear += ValueUtil.fixNumber(dsList.getValue(i, "ENTSC_PRD_YR"));

        succMonth += ValueUtil.fixNumber(dsList.getValue(i, "ENTSC_PRD_MM"));
        sumMonth += ValueUtil.fixNumber(dsList.getValue(i, "ENTSC_PRD_MM"));

        succDay += ValueUtil.fixNumber(dsList.getValue(i, "ENTSC_PRD_DD"));
        sumDay += ValueUtil.fixNumber(dsList.getValue(i, "ENTSC_PRD_DD"));
    }

    sumMonth += parseInt(sumDay/30);
    sumYear += parseInt(sumMonth/12);
    
    succMonth += parseInt(succDay/30);

    //2년이상, 6개월이상
    if ((succYear >= 1 || succMonth >= 6 ) && sumYear >= 2) {
        dsList.setValue(0, "CTNUTN_ENTRNC_YN", "Y");        
    } else {
        dsList.setValue(0, "CTNUTN_ENTRNC_YN", "N");        
    }
    
    dsList.setValue(0, "RECENT_PRD_YR", sumYear);
    dsList.setValue(0, "RECENT_PRD_MM", sumMonth % 12);
    dsList.setValue(0, "RECENT_PRD_DD", sumDay % 30);
    
//    console.log("sumDay : ", sumDay);
//    console.log("sumMonth : ", sumMonth);
//    console.log("sumYear : ", sumYear);
//    
//    console.log("succDay : ", succDay);
//    console.log("succMonth : ", succMonth);
//    console.log("succYear : ", succYear);
    
    return true;    
}

/**
 * Date -> String 변환
 * @param : date
 */
function dateToString(date){
    return date.getFullYear() 
         + (date.getMonth() < 9 ? "0" + (date.getMonth()) : (date.getMonth()))
         + (date.getDate() < 9 ? "0" + (date.getDate()) : (date.getDate()));
}

/**
 * crud type 
 * @param : psType : 조회, 수정
 */

function setDtlCrud(psType){
    
    if(psType == "READ"){
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlSave2", "btnDtlCancel"]);
        util.Control.setVisible(app, true, ["btnList", "btnDtlRevise"]);
        util.Control.setReadOnly(app, true, "grpData");
    }else if(psType == "UPDATE"){
        util.Control.setVisible(app, true, ["btnDtlSave2", "btnDtlCancel"]);
        util.Control.setVisible(app, false, "btnDtlRevise");
        util.Control.setReadOnly(app, false, ["grpData", "grpCont4"]);
        util.Control.setReadOnly(app, true, ["grpCont1"]);
        //20230719 이승재 - 이명상 이사님 요청 : 수정 시 입소내역추가, 입소내역 삭제도 되도록 수정
        util.Control.setReadOnly(app, false, ["grpCont3"]);
    }
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    app.lookup("dsDetailInfo").addRowData(0);
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue["CRTF_ISSU_MNG_NO"] != null) {
        
        // 리스트에서의 상세조회 화면 호출
        selectDtlList();
    } else {
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                
                app.lookup("dmRenu").setValue("CRTF_SE_CD", "05");
                util.Control.redraw(app, "grpData");
            }
        });
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb6Click( /* cpr.events.CMouseEvent */ e) {
    
    /** 
     * @type cpr.controls.SearchInput
     */
    
    var sipb6 = e.control;
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop", "사례대상자 정보 조회", 1280, 600, function(e) {
        
        var dialog = e.control;
        /**
         * @type cpr.data.RowConfigInfo
         */
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            //리턴값 설정
            dsDetailInfo.setValue(0, "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]); //대상자번호
            dsDetailInfo.setValue(0, "INDV_IDNTFC_NO", voReturnVal["INDV_IDNTFC_NO"]); //개인식별번호
            dsDetailInfo.setValue(0, "TRPR_NM_ENCPT", voReturnVal["TRPR_NM"]); //성명
            dsDetailInfo.setValue(0, "TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]); //생년월일
            dsDetailInfo.setValue(0, "SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]); //성별
            if(voReturnVal["ZIP"] != null && voReturnVal["ZIP"] != '')
                dsDetailInfo.setValue(0, "ZIP", voReturnVal["ZIP"]); //우편번호
            if(voReturnVal["PST_ADDR"] != null && voReturnVal["PST_ADDR"] != '')
                dsDetailInfo.setValue(0, "PST_ADDR", voReturnVal["PST_ADDR"]); //우편주소
            if(voReturnVal["DADDR"] != null && voReturnVal["DADDR"] != '')
                dsDetailInfo.setValue(0, "DADDR", voReturnVal["DADDR"]); //상세주소
            dsDetailInfo.setValue(0, "RCPT_INST_NO", voReturnVal["RCPT_INST_NO"]); //접수기관번호
//            dsDetailInfo.setValue(0, "TRPR_TELNO", voReturnVal["TRPR_TELNO"]); //대상자전화번호
            dsDetailInfo.setValue(0, "TRPR_TELNO", voReturnVal["MBL_TELNO"]); //대상자전화번호
            dsDetailInfo.setValue(0, "RRNO_ENCPT", voReturnVal["RRNO"]); //주민등록번호
            
            util.Control.redraw(app, "grpData");
        }
        
        if (dsDetailInfo.getValue(0, "TRPR_INFO_NO") != null) {
            
            doCreateList();
        }
        //20230717 추후 chk_cd때문에 에러나 혼동이 생긴다면 chk_cd를 하나 추가해서 사례실행 이후인 대상자만 출력되도록 변경해야함
    }, {
        CHK_CD: "6"
        , TRPR_NM: app.lookup("sipb6").value
        , CRTF_CODE: "Y"
    });
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e) {
    var btnDtlClose = e.control;
    app.close(isSave);
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e) {
    var btnDtlSave = e.control;

//    var rowCount = app.lookup("grd1").getRowCount();
    var dsList = app.lookup("dsList");
    var dmRenu = app.lookup("dmRenu");
    
    //입력항목 check
    if (!checkSave()) return false;

    //자립지원수당 지급 조건 check
    if (!checkSlfrlPensn()) return false;
        
    //저장서브미션
    util.Msg.confirm(app, "CRM-M001", "", function() {
        dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        
        for (var idx = 0; idx < dsList.getRowCount(); idx++) {
            dsList.setValue(idx, "TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));
            dsList.setValue(idx, "CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
            dsList.setValue(idx, "TRPR_REAL_RESDNC_ADDR", app.lookup("dsDetailInfo").getValue(0, "ADDR"));
            dsList.setValue(idx, "INST_NO", dmRenu.getValue("INST_NO"));
            
            dsList.setValue(idx, "CRTF_SE_CD", dmRenu.getValue("CRTF_SE_CD"));
            dsList.setValue(idx, "USE_FSBTY_NM", app.lookup("ipb1").value);
            dsList.setValue(idx, "RCPDSK_NM", app.lookup("ipb2").value);
            
            dsList.setValue(idx, "AGEA_CND_YN", dmRenu.getValue("AGEA_CND_YN"));
            dsList.setValue(idx, "YR_CND_YN", dmRenu.getValue("YR_CND_YN"));
            
            dsList.setRowState(idx, cpr.data.tabledata.RowState.INSERTED);
        }
        
        doSave();
        util.Msg.notify(app, "INF-M000", "저장되었습니다.");
    });
    
}

/*
 * "출력" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    var dmRenu = app.lookup("dmRenu");
    var dsList = app.lookup("dsList");
    var dsDetailInfo = app.lookup("dsDetailInfo");
    
//    var entscSum = (app.lookup("grd1").getFooterCellValue(2)+ "").split(":")[1].split("\n")[0].trim();
//    var bfeCtnutnEntrncYn = (app.lookup("grd1").getFooterCellValue(2)+ "").split(":")[2].trim();
    var entscSum = dsList.getValue(0, "RECENT_PRD_YR") + "년" 
                 + dsList.getValue(0, "RECENT_PRD_MM") + "개월" 
                 + dsList.getValue(0, "RECENT_PRD_DD") + "일";  
    var bfeCtnutnEntrncYn =  dsList.getValue(0, "CTNUTN_ENTRNC_YN");
    
    dmRenu.setValue('NM_DECPT', dsDetailInfo.getValue(0, "TRPR_NM_ENCPT"));
    dmRenu.setValue('TRPR_TELNO', dsDetailInfo.getValue(0, "TRPR_TELNO"));
    dmRenu.setValue('RRNO_ENCPT', app.lookup("opt11").text);
    dmRenu.setValue("ENTSC_SUM", entscSum);
    dmRenu.setValue("CTNUTN_ENTRNC_YN", bfeCtnutnEntrncYn);
    dmRenu.setValue("OFFCS_INST_NO", dsList.getValue(0, "INST_NO"));
    
    var initValue = dmRenu.getDatas();
    console.log("fwefe : "  + JSON.stringify(initValue));
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function(){
    
    }, initValue);
    
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(e){
    var btnDtlRevise = e.control;
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(e){
    var btnDtlCancel = e.control;
    setDtlCrud("READ");
}

/*
 * "저장2" 버튼(btnDtlSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSave2Click(e){
    var btnDtlSave2 = e.control;
    for(var idx = 0; idx < app.lookup("grd1").getRowCount(); idx++){
        console.log("fwefwe :" + app.lookup("grd1").getCellValue(idx, 'PENSN_INST_NM'));
    	if(!app.lookup("grd1").getCellValue(idx, 'PENSN_INST_NM')){
    	    util.Msg.alert(app, "쉼터명을 입력해주세요", null, null, '알림');
    	    return false;
    	}
    }
    doUpdate();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var grd1 = e.control;
    
    var voGrdList = app.lookup("grd1");
    var voDsList = app.lookup("dsList");
    
    var rowIdx = voGrdList.getSelectedRowIndex();
    
    console.log(voDsList.getValue(rowIdx, "PENSN_INST_NO"));
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbInstNmSearch(e){
    var sipbInstNm = e.control;
    
    var rowIndex = app.lookup("grd1").getSelectedRowIndex();

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관 검색 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {

            var dsList = app.lookup("dsList");
            
            dsList.setValue(rowIndex, "PENSN_INST_NO", voReturnVal.getValue("INST_NO")); //기관번호
            dsList.setValue(rowIndex, "PENSN_INST_NM", voReturnVal.getValue("INST_NM")); //기관명
        }
        
        app.lookup("grp1").redraw();
         
    }, {"LINK_UNT_TASKWK_SE_CD" : "U04"});

}


/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDtiTrmnYmdBeforeValueChange(e){
    var dtiTrmnYmd = e.control;
    
    var rowIndex = app.lookup("grd1").getSelectedRowIndex();
    var bgngYmd = app.lookup("dsList").getValue(rowIndex, "CASE_BGNG_YMD");
    
    if (ValueUtil.isNull(bgngYmd)) {
        util.Msg.alert(app, "입소일을 먼저 입력해주세요.");
        return false;
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtnBeforeDelete(e){
    var comGridBtn = e.control;
    
    var rowIndex = app.lookup("grd1").getSelectedRowIndex();
    var dsList = app.lookup("dsList");
    
    if (!ValueUtil.isNull(dsList.getValue(rowIndex, "CASE_MNG_NO"))) {
        util.Msg.alert(app, "삭제 할수 없는 데이터 입니다.");
        return false;
    }
    
}


/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiTrmnYmdValueChange(e){
    var dtiTrmnYmd = e.control;

    var rowIndex = app.lookup("grd1").getSelectedRowIndex();
    var dsList = app.lookup("dsList");
    var bgngYmd = dsList.getValue(rowIndex, "CASE_BGNG_YMD");

    if (bgngYmd > dtiTrmnYmd.value) {
        util.Msg.alert(app, "입소일이 퇴소일 보다 클 수 없습니다.", null, function(){
            dsList.setValue(rowIndex, "CASE_TRMN_YMD", "");                     
         });
        return false;
    }
    
    var rtnVal = getEntrncPrd(bgngYmd, dtiTrmnYmd.value);
    
    dsList.setValue(rowIndex, "ENTSC_PRD_YR", rtnVal["PRD_YR"]);
    dsList.setValue(rowIndex, "ENTSC_PRD_MM", rtnVal["PRD_MM"]);
    dsList.setValue(rowIndex, "ENTSC_PRD_DD", rtnVal["PRD_DD"]);
    
}


/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiBgngYmdValueChange(e){
    var dtiBgngYmd = e.control;

    var rowIndex = app.lookup("grd1").getSelectedRowIndex();
    var dsList = app.lookup("dsList");
    var trmnYmd = dsList.getValue(rowIndex, "CASE_TRMN_YMD");

    if (ValueUtil.isNull(trmnYmd)) {
        return true;
    }

    if (dtiBgngYmd.value > trmnYmd) {
        util.Msg.alert(app, "입소일이 퇴소일 보다 클 수 없습니다.", null, function(){
            dsList.setValue(rowIndex, "CASE_BGNG_YMD", "");                     
         });
        return false;
    }
    
    var rtnVal = getEntrncPrd(dtiBgngYmd.value, trmnYmd);
    
    dsList.setValue(rowIndex, "ENTSC_PRD_YR", rtnVal["PRD_YR"]);
    dsList.setValue(rowIndex, "ENTSC_PRD_MM", rtnVal["PRD_MM"]);
    dsList.setValue(rowIndex, "ENTSC_PRD_DD", rtnVal["PRD_DD"]);
}

