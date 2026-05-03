/************************************************
 * @파일명 : grCaseMtgReg.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 5. 2. 오전 11:32:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY"); // 올해연도(YYYY)
var vsCurrentMonth = moment().subtract(0, "months").format("MM"); // 올해월(MM)
var vsCurrentDay   = moment().subtract(0, "months").format("DD"); // 오늘일자(DD)
var vsHour         = moment().format("HHmm");                                // 현재시간(HH:mm)


var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var msCrudType = ""; // step에 따른 탭 상태

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
var instNm = util.Auth.getUserInfo(app, "INST_NM"); // 기관명
var instNo = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호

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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    
		    /* 첨부파일 조회*/
            app.lookup("cmnsinglefileupload1").getFiles();		    
		    
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
		
		fn_setDtlCrud("READ");
	});
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
//	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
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
            var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
            var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
            var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0";
            
            for (var idx = 0; idx < vcCmbList.length; idx++) {
                
                var vcCmbId = vcCmbList[idx].id;
                var vcCmbCtrol = app.lookup(vcCmbId);
                
                var cmbFbl = vcCmbCtrol.fieldLabel;
                var cmbText = vcCmbCtrol.text;
                
                /* 코드필터*/
                if (vcCmbId != "" && vcCmbId != null) {
                    vcCmbCtrol.filterExp = filterExp;
                }
            }
            for (var idx = 0; idx < vcRdoList.length; idx++) {
                
                var vcRdoId = vcRdoList[idx].id;
                var vcRdoCtrol = app.lookup(vcRdoId);
                
                var rdoFbl = vcRdoCtrol.fieldLabel;
                var rdoText = vcRdoCtrol.text;
                
                /* 코드필터*/
                if (vcRdoId != "" && vcRdoId != null) {
                    vcRdoCtrol.filterExp = filterExp;
                }
            }
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    fn_callCommCd(); // 공통코드 조회
    
    if (psType == "READ") {
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); // 저장, 취소
        if(mdfUseYn == 'Y') util.Control.setVisible(app, true, ["btnUpdate"]); // 수정
        
        
    } else {
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            if(regUseYn == 'Y') util.Control.setVisible(app, true, ["btnSave"]); // 저장
            util.Control.setVisible(app, false, ["btnUpdate", "btnRestore"]); // 수정, 취소
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            if(regUseYn == 'Y') util.Control.setVisible(app, true, ["btnSave", "btnRestore"]); // 저장, 취소
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); // 수정, 삭제 
            
        }
        util.Control.setReadOnly(app, false, ["grpData"]);
    }
    
    util.Control.redraw(app, "grpData");
    
}

/* 등록시 접속한 담당자 셋팅*/
function setPic(){
    
    var voPic = app.lookup("dsCaseMtgPic");
    if(voPic.getRowCount() == 0) {
        voPic.addRow();
        voPic.setValue(0, "PIC_NO"          , enfsnNo);  /* 담당자번호*/
        voPic.setValue(0, "PIC_NM"          , userNm);   /* 담당자이름*/
        voPic.setValue(0, "PIC_INST_NO"     , instNo);   /* 담당자기관번호*/
        voPic.setValue(0, "PIC_INST_NM"     , instNm);   /* 담당자기관명*/
        voPic.setValue(0, "PRCDNG_WRT_YN"   , "N");      /* 회의록자성여부*/
    }
    
    app.lookup("grdCaseMtgPic").redraw();                       
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
//	// 화면 구성시 필요한 데이터 조회
    fn_callCommCd(); // 공통코드 조회
	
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
//        console.log(e.newValue);
    } 
     
    if (e.property == "type") {
    
        if (e.newValue == "READ") {
            msCrudType = "READ";
            
        } else if (e.newValue == "CREATE") {
            msCrudType = "CREATE";
            
            app.lookup("dsCaseMtg").insertRowData(0);
            app.lookup("dsCaseMtg").setValue(0, "MTG_HDMT_YMD", vsToday);
//            app.lookup("dsCaseMtg").setValue(0, "HDMT_BGNG_HR", vsHour);
            
            util.Control.redraw(app, "grpCaseMtgInfoSub");
            
            /* 접속한 담당자셋팅*/
            setPic();
        }
    }else if(e.property == "data"){
        app.lookup("dmSearch").build(e.newValue);
        msCrudType = "READ";
        doList(); // 상세조회
    } 
    
    fn_setDtlCrud(msCrudType);   
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    
    var nIdx     = util.Grid.getIndex(app, "grdCaseTrprList");
    var rowState = util.DataSet.getRowStateString(app, "dsCaseTrprList", nIdx);
    if(rowState == "I") {

        //사례대상자조회(단위업무구분코드(UNT_TASKWK_SE_CD)가 접속자와 동일하고, 사례진행상태구분코드(CASE_PRGRS_STTS_SE_CD)가 '01'or'02'인 사례대상자를 조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/caseTrprInfoInqPop", "사례대상자정보 조회", 1200, 600, function(e) {

            var dsCaseTrprList = app.lookup("dsCaseTrprList");

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if (!ValueUtil.isNull(voReturnVal)) {
                for(var i=0; i<voReturnVal.length; i++) {
                    for(var j=0; j<dsCaseTrprList.getRowCount(); j++) {
                        var sCaseMngNo    = dsCaseTrprList.getValue(j, "CASE_MNG_NO");
                        var sCaseMngOdrno = dsCaseTrprList.getValue(j, "CASE_MNG_ODRNO");

                        if(sCaseMngNo    == voReturnVal[i]["CASE_MNG_NO"] &&
                           sCaseMngOdrno == voReturnVal[i]["CASE_MNG_ODRNO"]) {
                            util.Msg.alert(app, "해당 사례대상자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                    }

                    var cnt = -1;
                    if(i == 0) {
                        cnt = nIdx;
                    } else {
                        app.lookup("dsCaseTrprList").addRow();
                        var cnt = util.Grid.getRowCount(app, "grdCaseTrprList")-1;
                    }
                    
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_NM"                   , voReturnVal[i]["TRPR_NM"]);               //성명
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_BRTH_YMD"             , voReturnVal[i]["TRPR_BRTH_YMD"]);         //생년월일
                    app.lookup("dsCaseTrprList").setValue(cnt, "SXDC_SE_CD"                , voReturnVal[i]["SXDC_SE_CD"]);            //성별
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_INFO_NO"              , voReturnVal[i]["TRPR_INFO_NO"]);          //대상자번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_NO"               , voReturnVal[i]["CASE_MNG_NO"]);           //사례관리번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_ODRNO"            , voReturnVal[i]["CASE_MNG_ODRNO"]);        //사례관리차수
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_BGNG_YMD"             , voReturnVal[i]["CASE_BGNG_YMD"]);         //사례시작일자
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_TRMN_YMD"             , voReturnVal[i]["CASE_TRMN_YMD"]);         //사례종결일자
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PIC_NO"               , voReturnVal[i]["CASE_PIC_NO"]);           //사례담당자번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PIC_NM"               , voReturnVal[i]["CASE_PIC_NM"]);           //사례담당자명
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NO"               , voReturnVal[i]["PIC_INST_NO"]);           //담당자기관번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NM"               , voReturnVal[i]["PIC_INST_NM"]);           //담당자기관명
                    app.lookup("dsCaseTrprList").setValue(cnt, "ACBG_SE_CD"                , voReturnVal[i]["ACBG_SE_CD"]);            //학력구분
                    app.lookup("dsCaseTrprList").setValue(cnt, "GRDTN_STTS_SE_CD"          , voReturnVal[i]["GRDTN_STTS_SE_CD"]);      //졸업상태구분
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_CRTR_YMD"             , voReturnVal[i]["DDLN_CRTR_YMD"]);         //마감기준년월
                    app.lookup("dsCaseTrprList").setValue(cnt, "INST_NO"                   , voReturnVal[i]["INST_NO"]);               //기관번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "UNT_TASKWK_SE_CD"          , voReturnVal[i]["UNT_TASKWK_SE_CD"]);      //단위업무구분코드
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_YM"                   , voReturnVal[i]["DDLN_YM"]);               //마감년월
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_YN"                   , voReturnVal[i]["DDLN_YN"]);               //마감여부
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_APLCN_CRTR_SE_CD"     , voReturnVal[i]["DDLN_APLCN_CRTR_SE_CD"]); //마감적용기준구분코드
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_NO_ODRNO"         , (voReturnVal[i]["CASE_MNG_NO"] + voReturnVal[i]["CASE_MNG_ODRNO"])); 
                    
//                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PRGRS_STTS_TYPE_SE_CD", "01");                                    //사례진행상태유형구분코드(01:사례관리)
                }

                util.Control.redraw(app, "grpCaseTrprList");

                util.Grid.selectRow(app, "grdCaseTrprList", 0, false);
            }
            
            console.log(app.lookup("dsCaseTrprList").getRowDataRanged());
        });
    }     
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var sipb2 = e.control;
    
    var nIdx  = util.Grid.getIndex(app, "grdCaseTrprList");
    var objDs = app.lookup("grdCaseTrprList").dataSet;
    
    for(var i=0; i<objDs.getColumnNames().length; i++) {
//        objDs.setValue(nIdx, objDs.getColumnNames()[i], "");
        
        objDs.setValue(nIdx, objDs.getColumnNames()[i], null);
        
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_ATDRN_NMClick(e){
    var sipb_ATDRN_NM = e.control;

    var nIdx     = util.Grid.getIndex(app, "grdCaseMtgAtdrn2");
    var rowState = util.DataSet.getRowStateString(app, "dsCaseMtgAtdrn", nIdx);   
    
    if(rowState == "I") {
        
    var appid       = "app/itgcms/syscmmn/popup/WorkerMulti";
    var headerTitle = "회의참석자 검색";
    var width       = 1140;
    var height      =  760;
    
    var unitCode    = untTaskwk;
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : unitCode};      
        
        util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

            var dsCaseMtgAtdrn = app.lookup("dsCaseMtgAtdrn");

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
            
            console.log("===== 회의참석자 return =====");
            console.log(voReturnVal.getRowDataRanged().length);
            console.log(voReturnVal.getRowDataRanged());
            console.log(voReturnVal.getRowDataRanged()[0]);

            if (!ValueUtil.isNull(voReturnVal)) {
                for(var i=0; i < voReturnVal.getRowDataRanged().length; i++) {
                    
                    var rowDatas = voReturnVal.getRowDataRanged();
                    
                    for(var j=0; j<dsCaseMtgAtdrn.getRowCount(); j++) {
                        var sAtdrnNm  = dsCaseMtgAtdrn.getValue(j, "ATDRN_NM");
                        var sAtdrnNo  = dsCaseMtgAtdrn.getValue(j, "ATDRN_NO");

                        if(sAtdrnNm  == rowDatas[i]["FLNM"] &&
                           sAtdrnNo  == rowDatas[i]["MEMBER_NO"]) {
                            util.Msg.alert(app, "해당 참석자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                    }

                    var cnt = -1;
                    if(i == 0) {
                        cnt = nIdx;
                    } else {
                        app.lookup("dsCaseMtgAtdrn").addRow();
                        var cnt = util.Grid.getRowCount(app, "grdCaseMtgAtdrn2")-1;
                    }
                    
                    app.lookup("dsCaseMtgAtdrn").setValue(cnt, "ATDRN_NM"       , rowDatas[i]["FLNM"]);          //참석자성명
                    app.lookup("dsCaseMtgAtdrn").setValue(cnt, "ATDRN_NO"       , rowDatas[i]["MEMBER_NO"]);     //참석자번호
                    app.lookup("dsCaseMtgAtdrn").setValue(cnt, "ATND_BGNG_HR"   , vsHour);                       // 참석시작시간 
                    app.lookup("dsCaseMtgAtdrn").setValue(cnt, "ATND_END_HR"    , vsHour);                       //참석종료시간
                    
                }
                util.Control.redraw(app, "grdCaseMtgAtdrn2");
                util.Grid.selectRow(app, "grdCaseMtgAtdrn2", 0, false);
            }
        }, initValue);        
    }     
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_ATDRN_NMClear(e){
    var sipb_ATDRN_NM = e.control;
    
    var vcGrdList     = app.lookup("grdCaseMtgAtdrn2");
    var pnRowIndex = vcGrdList.getSelectedRowIndex();    
    
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn2", "ATDRN_NM"     , null , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn2", "ATDRN_NO"     , null , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn2", "ATND_BGNG_HR" , null , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn2", "ATND_END_HR"  , null , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn2", "RM_CN"        , null , pnRowIndex);
    
    util.Control.redraw(app, "grdCaseMtgAtdrn2");       
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_PIC_NMClick(e){
    var sipb_PIC_NM = e.control;

    var nIdx     = util.Grid.getIndex(app, "grdCaseMtgPic2");
    var rowState = util.DataSet.getRowStateString(app, "dsCaseMtgPic", nIdx);   
    
    if(rowState == "I") {
        
    var appid       = "app/itgcms/syscmmn/popup/WorkerMulti";
    var headerTitle = "회의참석자 검색";
    var width       = 1140;
    var height      =  760;
    
    var unitCode    = untTaskwk;
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : unitCode};      
        
        util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

            var dsCaseMtgPic = app.lookup("dsCaseMtgPic");

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
                for(var i=0; i < voReturnVal.getRowDataRanged().length; i++) {
                    
                    var rowDatas = voReturnVal.getRowDataRanged();
                    
                    for(var j=0; j<dsCaseMtgPic.getRowCount(); j++) {
                        var sPicNm  = dsCaseMtgPic.getValue(j, "PIC_NM");
                        var sPinNo  = dsCaseMtgPic.getValue(j, "PIC_NO");

                        if(sPicNm  == rowDatas[i]["FLNM"] &&
                           sPinNo  == rowDatas[i]["MEMBER_NO"]) {
                            util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                    }

                    var cnt = -1;
                    if(i == 0) {
                        cnt = nIdx;
                    } else {
                        app.lookup("dsCaseMtgPic").addRow();
                        var cnt = util.Grid.getRowCount(app, "grdCaseMtgPic2")-1;
                    }
                    
                    app.lookup("dsCaseMtgPic").setValue(cnt, "PIC_NM"                  , rowDatas[i]["FLNM"]);                  //참석자성명
                    app.lookup("dsCaseMtgPic").setValue(cnt, "PIC_NO"                  , rowDatas[i]["MEMBER_NO"]);             //참석자번호
                    app.lookup("dsCaseMtgPic").setValue(cnt, "PIC_INST_NM"                  , rowDatas[i]["INST_NM"]);             //참석자번호
                    app.lookup("dsCaseMtgPic").setValue(cnt, "PIC_INST_NO"                  , rowDatas[i]["INST_NO"]);             //참석자번호
                    
                }
                util.Control.redraw(app, "grdCaseMtgPic2");
                util.Grid.selectRow(app, "grdCaseMtgPic2", 0, false);
            }
        }, initValue);        
    }    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_PIC_NMClear(e){
    var sipb_PIC_NM = e.control;
    
    var vcGrdList     = app.lookup("grdCaseMtgPic2");
    var pnRowIndex = vcGrdList.getSelectedRowIndex();
    
    util.Grid.setCellValue(app, "grdCaseMtgPic2", "PIC_NM"     , null    , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgPic2", "PIC_NO"     , null    , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgPic2", "PIC_INST_NM", null    , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgPic2", "PIC_INST_NO", null    , pnRowIndex);
    
    util.Control.redraw(app, "grdCaseMtgPic2");      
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
     
    // 프리폼 필수값 유효성 체크 (저장 confirm 전에 체크)
    if (!util.validate(app, "grpCaseMtgInfoSub")) return false; // 사례회의 정
    
    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    if(dsCaseTrprList.getRowCount() == 0) {
        util.Msg.alert(app, "대상자를 등록해주시기 바랍니다.");
        return false;
    } else {
        if(dsCaseTrprList.getRowCount() == dsCaseTrprList.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
            util.Msg.alert(app, "대상자를 등록해주시기 바랍니다..");
            return false;
        }            
    }
    
    var dsCaseMtgPic = app.lookup("dsCaseMtgPic");
    if(dsCaseMtgPic.getRowCount() == 0) {
        util.Msg.alert(app, "회의 담당자를 등록해주시기 바랍니다.");
        return false;
    } else {
        if(dsCaseMtgPic.getRowCount() == dsCaseMtgPic.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
            util.Msg.alert(app, "회의 담당자를 등록해주시기 바랍니다.");
            return false;
        }            
    }    

    if (!util.validate(app, "grpCaseTrprList")) return false;   // 대상자 목록    
    if (!util.validate(app, "grdCaseMtgAtdrn2")) return false;  // 참석자 목록    
    if (!util.validate(app, "grdCaseMtgPic2")) return false;    // 담당자 목록    
    
    
    var psTitle = "집단사례회의 저장";
    var psMsgId = "집단사례회의를 저장 하시겠습니까?";
    
    util.Msg.confirm(app, psMsgId, null, function(){
        
//        doSave();
        var vcFileUpload = app.lookup("cmnsinglefileupload1");
        vcFileUpload.send(doSave);                
        
    }, function(){
        /*pfCancleCallbackFn*/
        
    }, psTitle);
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    /* 수정*/
    fn_setDtlCrud("UPDATE");    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    // 상세조회
    doList();
    fn_setDtlCrud("READ");    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    if (app.getRootAppInstance().hasAppMethod("getMenuPath")) {
        var voMenuInfo = util.Auth.getMenuInfo(app);
        
        var vsCallPage = voMenuInfo.get("URL_ADDR");
        
        vsCallPage = vsCallPage.replace(".clx", "");
        
        var mdiCn = app.getRootAppInstance().lookup("mdiCn");
        var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
        mdiCn.close(vcFindItem);
    }    
}


