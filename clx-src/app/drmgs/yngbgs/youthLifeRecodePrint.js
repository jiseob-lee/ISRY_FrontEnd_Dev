/************************************************
 * @파일명 : youthliferecode_opinion_reg.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 25. 오전 11:23:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 * - 수정 : 2022. 6. 21. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var caseMngNo = "";
var caseMngOdrno = "";
var flnmEncpt = "";
var yngbgs = ""; 
var yngbgsNm = ""; 
var mblTelNo = "";
var fileInfo = "";

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);
var vsYear        = vdTodayDate.substring(0,4);
var vsNextYear    = Number(vdTodayDate.substring(0,4)) + 1;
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
            if(ValueUtil.isNull(app.lookup("dmSearch").getValue("CRTF_ISSU_MNG_NO"))){
                util.Submit.send(app, "subCrtfIssuMngNo", function(pbSuccess){
                    console.log("aaa = ", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
                });            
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    console.log("#######################################");
    console.log(voInitValue);
    console.log("#######################################");
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        var dmSearch = app.lookup("dmSearch");
        
        caseMngNo = voInitValue.INDV_DSCSN_REQSTD_NO;
        caseMngOdrno = voInitValue.CASE_MNG_ODRNO;
        mblTelNo = voInitValue.MBL_TELNO_ENCPT;
        fileInfo = voInitValue.FILE_INFO;
        
        dmSearch.setValue("CASE_MNG_NO", caseMngNo);
        dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
        dmSearch.setValue("CRTF_ISSU_MNG_NO", voInitValue.CRTF_ISSU_MNG_NO);
        dmSearch.setValue("CRTF_ISSU_SN", voInitValue.CRTF_ISSU_SN);
        
        flnmEncpt = voInitValue.FLNM_ENCPT;
        yngbgsNm = voInitValue.YNGBGS_NM;
        yngbgs = voInitValue.YNGBGS;
        //dmSearch.setValue("UNIVA_MTCLTN_YR", vsNextYear);
        //var detTerm = String(Number(vsYear)-3) + ".01.01 ~" + String(Number(vsYear)-1) + ".12.31" 
        //app.lookup("opt2").value = detTerm;
        
        app.lookup("dmRenu").setValue("CRTF_ISSU_MNG_NO", voInitValue.CRTF_ISSU_MNG_NO);
        
        var dsYear = app.lookup("dsYear");
        dsYear.addRow();
        dsYear.setValue(0, "YEAR", vsYear);
        dsYear.setValue(0, "VALUE", vsYear);
        dsYear.addRow();
        dsYear.setValue(1, "YEAR", vsNextYear);
        dsYear.setValue(1, "VALUE", vsNextYear);
        
        dmSearch.setValue("UNIVA_MTCLTN_YR", vsNextYear);
        
        onCmb2SelectionChange();
        util.Control.redraw(app, "grp2");
        
        doList();
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbxPrufPapersValueChange(e){
    var cbxPrufPapers = e.control;
    
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    app.close();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    var sYear = app.lookup("cmb2").value;
    var detTerm = String(Number(sYear)-3) + ".01.01 ~" + String(Number(sYear)-1) + ".12.31" 
    app.lookup("opt2").value = detTerm;
    util.Control.redraw(app, "grp2");
}

/*
 * "사진미포함출력" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    clipsoftPop(false);
}

/*
 * "사진포함출력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    clipsoftPop(true);
}

/*
 * 청소년생활기록부 출력 클립소프트(clipsoft) 호출
 * 사진 출력과 사진 미출력 구분해서 호출
 */
function clipsoftPop(bState){
    var voDmRenu = app.lookup("dmRenu");
    if(yngbgsNm == "" || yngbgsNm == null){
        voDmRenu.setValue("NM_DECPT", yngbgs);
    }else{
        voDmRenu.setValue("NM_DECPT", yngbgsNm);
    }
    voDmRenu.setValue("CRTF_SE_CD", "14"); // 14 : 청소년 생활 기록부
    voDmRenu.setValue("CASE_MNG_NO", caseMngNo);
    voDmRenu.setValue("CASE_MNG_ODRNO", caseMngOdrno);
    voDmRenu.setValue("FLNM_ENCPT", flnmEncpt);
    voDmRenu.setValue("TRPR_TELNO", mblTelNo);
    if(bState){
        voDmRenu.setValue("FILE_INFO", fileInfo);
    } else {
        voDmRenu.setValue("FILE_INFO", "");
    }
    
    var initValue = voDmRenu.getDatas();
    
    console.log("initValue " , initValue);
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function(){
        
    
    }, initValue);
}