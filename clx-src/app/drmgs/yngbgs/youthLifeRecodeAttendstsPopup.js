/************************************************
 * @파일명 : youthliferecode_attendsts_reg.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 25. 오후 1:55:09
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 7. 14. lee.taeho
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sType  = null;
var _sStatus = null;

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

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grp2")) return false;

    var objMultifileupload = app.lookup("cmnMultifileUpload");//첨부파일
    objMultifileupload.send(function(){
        
        if(objMultifileupload.getFileList().length == 0) {            
             app.lookup("dmAtncSittn").setValue("ATFINO", "");            
         }

        // 저장 서브미션 호출
        util.Submit.send(app, "subAtncSittnSave", function(pbSuccess){
            if(pbSuccess){

                var msgCn = "";
                if(sType == "CREATE") {
                    msgCn = "등록 되었습니다.";
                } else if(sType == "MODIFY") {
                    msgCn = "수정 되었습니다.";
                }

                util.Msg.notify(app, "INF-M000", msgCn);

                app.close({
                    complete : "Y"
                });
            }
        });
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
    
    if(voInitValue){
        sType          = voInitValue.type;
        var selectData = voInitValue.selectData;
        util.DataMap.clear(app, "dmAtncSittn");
        var voDsMap = app.lookup("dmAtncSittn");
        voDsMap.setValue("TYPE", sType);
        
        console.log("sType :::: " + sType);
        
        // 부모창에서 전달받은 ROW DATA 셋팅
        if(sType == "CREATE") {
            voDsMap.setValue("CASE_MNG_NO"   , voInitValue.caseMngNo);
            voDsMap.setValue("CASE_MNG_ODRNO", voInitValue.caseMngOrdno);
            voDsMap.setValue("USE_YN"        , "Y");
            voDsMap.setValue("BGNG_YMD", voInitValue.bgngYmd);
            voDsMap.setValue("END_YMD", voInitValue.endYmd);

        } else if(sType == "MODIFY") {
            
            console.log("length ::::: " + selectData.length);
            
            if(selectData.length > 0) {
                var data    = selectData[0];
                
                console.log("data ::::: " + data.toString());
                
                console.log("INDV_DSCSN_REQSTD_NO 111::::: " + data.REG_DAYCNT);
                console.log("INDV_DSCSN_REQSTD_NO 111::::: " + data.CASE_MNG_ODRNO);
                console.log("출석시작일자 111::::: " + data.ATEND_BGNG_YMD);
                console.log("출석종료일자 222::::: " + data.ATEND_END_YMD);
                console.log("색인일련번호 333::::: " + data.INDEX_SN);
                
                voDsMap.setValue("CASE_MNG_NO"          , data.INDV_DSCSN_REQSTD_NO);
                voDsMap.setValue("CASE_MNG_ODRNO"       , data.CASE_MNG_ODRNO);
                voDsMap.setValue("INDEX_SN"             , data.INDEX_SN);
                voDsMap.setValue("ATEND_YR"             , data.ATEND_YR);
                voDsMap.setValue("ATEND_BGNG_YMD"       , data.ATEND_BGNG_YMD); // 출석시작일자
                voDsMap.setValue("ATEND_END_YMD"        , data.ATEND_END_YMD);  // 출석종료일자
                voDsMap.setValue("ATEND_DAYCNT"         , data.ATEND_DAYCNT);
                voDsMap.setValue("DISS_ABSNC_DAYCNT"    , data.DISS_ABSNC_DAYCNT);   
                voDsMap.setValue("INRECO_ABSNC_DAYCNT"  , data.INRECO_ABSNC_DAYCNT);   
                voDsMap.setValue("ETC_ABSNC_DAYCNT"     , data.ETC_ABSNC_DAYCNT);
                voDsMap.setValue("DISS_LATEN_NOCS"      , data.DISS_LATEN_NOCS);    
                voDsMap.setValue("INRECO_LATEN_NOCS"    , data.INRECO_LATEN_NOCS);    
                voDsMap.setValue("ETC_LATEN_NOCS"       , data.ETC_LATEN_NOCS);
                voDsMap.setValue("DISS_LRLY_NOCS"       , data.DISS_LRLY_NOCS);   
                voDsMap.setValue("INRECO_LRLY_NOCS"     , data.INRECO_LRLY_NOCS);   
                voDsMap.setValue("ETC_LRLY_NOCS"        , data.ETC_LRLY_NOCS);
                voDsMap.setValue("DISS_RESULT_NOCS"     , data.DISS_RESULT_NOCS);  
                voDsMap.setValue("INRECO_RESULT_NOCS"   , data.INRECO_RESULT_NOCS);  
                voDsMap.setValue("ETC_RESULT_NOCS"      , data.ETC_RESULT_NOCS);
                voDsMap.setValue("PRTCLR_MATTER_CN"     , data.PRTCLR_MATTER_CN);
                voDsMap.setValue("ATFINO"               , data.ATFINO);
                voDsMap.setValue("REG_DAYCNT"           , data.REG_DAYCNT);
            }


                app.lookup("dmSearch").setValue("INDV_DSCSN_REQSTD_NO", data.INDV_DSCSN_REQSTD_NO);
                app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", data.CASE_MNG_ODRNO);
                app.lookup("dmSearch").setValue("INDEX_SN", data.INDEX_SN);             
                // 수정조회 서브미션 호출
                util.Submit.send(app, "subAtncSittnModify", function(pbSuccess){  
                if(pbSuccess){
                    console.log("출결상황조회 성공");
                    util.Control.redraw(app, 'grp1'); 
                }
            });

            
        }

        //첨부파일 정보 조회
        app.lookup("cmnMultifileUpload").getFiles();

        util.Control.redraw(app, "grp2");

        // TYPE(등록 or 수정)에 따른 버튼 visible 처리        
        app.lookup("btnSave").visible = false;
        app.lookup("btnRevise").visible = false;        

        if(sType == "CREATE") {
            console.log("sType 결과::::: " + sType);
            
            app.lookup("btnSave")  .visible = true;

        } else if(sType == "MODIFY") {
            app.lookup("btnRevise").visible = true;
                        
        }
    }
}

/*
 * "기간" 아웃풋(optBgngPrd2)에서 value-change 이벤트 발생 시 호출.
 * Output의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onOptBgngPrd2ValueChange(e){
    var optBgngPrd2 = e.control;
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtnReviseClick(e){
    
    console.log("수정버튼 클릭 시작 :::::");
    
    var btnRevise = e.control;
    
    doSave();  
    
}

/*
 * "닫기" 버튼(btnDelete2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtnDelete2Click(e){
    
    var btnDelete2 = e.control;
    app.close();
    
}

/*
 * "등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 등록버튼
 */
function onBtnSaveClick(e){
        
    var btnSave = e.control;
    var dmAtncSittn = app.lookup("dmAtncSittn");
    if (ValueUtil.isNull(dmAtncSittn.getValue("ATEND_YR"))) {
        util.Msg.alert(app, "연도를 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmAtncSittn.getValue("ATEND_DAYCNT"))) {
        util.Msg.alert(app, "출석일수를 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmAtncSittn.getValue("ATEND_BGNG_YMD")) || ValueUtil.isNull(dmAtncSittn.getValue("ATEND_END_YMD"))) {
        util.Msg.alert(app, "기간의 시작일자와 종료일자를 입력하세요.");
        return;
    }
    doSave();
    
}

/**
 * 등록일수 계산
 */
function doCalDayCnt(oNewDatCnt1,oNewDatCnt2){
    
    console.log("등록일수 계산 :::::" + oNewDatCnt1);
    
    var sAtendDayCnt = ""; // 출석일수
    var dsPrdList = app.lookup("dsPrdList");    
    for(var i=0; i<dsPrdList.getRowCount(); i++) {
//        sAtendDayCnt =  getSum(dsPrdList.getValue(i,"ATEND_DAYCNT"));                
//        sAtendDayCnt =  "getSum(/"ATEND_DAYCNT/")";
    }    
    console.log("출석일수 계산 :::::" + sAtendDayCnt);
//    returnValue.copyToDataSet(dsPrdList, "CBX2=='1'"); // 선택한 것들만 가져옴
    
    // TODO 등록일수에 출석일수도 sum해야함
    var a = app.lookup("ipb1");       // 출석일수
    var b = app.lookup("ipbAbsncDayCntDiss");   // 결석일수_질병
    var c = app.lookup("ipb7");                 // 결석일수_미인정
    var d = app.lookup("ipb12");                // 결석일수_기타
    var e = app.lookup("ipbRegDayCnt");         // 등록일수
    
    var sum = 
              cpr.utils.Util.toNumber(a.value) + 
              cpr.utils.Util.toNumber(b.value) +
              cpr.utils.Util.toNumber(c.value) +
              cpr.utils.Util.toNumber(d.value);
     
    e.value = sum;
}

/*
 * "지원서비스 검색" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 지원서비스 검색 버튼
 */
function onBtn1Click(e){
    
    var btn1 = e.control;
    var voInitValue = app.getHostProperty("initValue");
    
    console.log("args 지원서비스 검색 버튼:::::: " + voInitValue.caseMngNo + ":::::" + voInitValue.caseMngOrdno);
    
    util.DataSet.clear(app, "dsPrdList"); // dsPrdList 클리어
    
    var arr = [];
    var initValue = {
         type         : "CREATE"
       , caseMngNo    : voInitValue.caseMngNo
       , caseMngOrdno : voInitValue.caseMngOrdno
//       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeSprtPopup", "지원서비스 검색", 800, 700,  function( /*cpr.events.CUIEvent*/ e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
//            //팝업 반환값에 대한 콜백처리
//            if(returnValue.complete == "Y"){
//                doList("save");
//            }
            
            var dmAtncSittn = app.lookup("dmAtncSittn");
            var dsPrdList = app.lookup("dsPrdList");
            
            dsPrdList.clearData();
//            returnValue.copyToDataSet(dsPrdList, "CBX2=='1'"); // 선택한 것들만 가져옴
            var atendDaycnt = 0;
            for(var i=0; i<returnValue.getRowCount() ;i++){
                console.log("@@@ = ", returnValue.getRowData(i));
                dsPrdList.addRowData(returnValue.getRowData(i));
                atendDaycnt += returnValue.getRowData(i).ATEND_DAYCNT;
            }

            
            if(!app.lookup('dti1').value && !!app.lookup("dmAtncSittn").getValue("BGNG_YMD")) {
                app.lookup('dti1').value = app.lookup("dmAtncSittn").getValue("BGNG_YMD");
            }
            if(!app.lookup('dti2').value && !!app.lookup("dmAtncSittn").getValue("END_YMD")) {
                app.lookup('dti2').value = app.lookup("dmAtncSittn").getValue("END_YMD");
            }
            //if(!app.lookup('ipb1').value) app.lookup('ipb1').value = atendDaycnt;
                       
            
            util.Control.redraw(app, 'grp2'); 
            util.Control.redraw(app, 'grd1'); 
            
        }

    }, initValue);
    
}

