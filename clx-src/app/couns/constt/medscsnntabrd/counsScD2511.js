/************************************************
 * @파일명 : counsScD2511.js
 * @프로그램명 :  
 * @작성자 : Hong.Jun.woo
 * @작성일자: 2023. 1. 10. 오후 3:29:26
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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) { 
            
            var rspnsCnDtl              = "";
            var rspnsCnChttTimeDtl      = "";
            var dmSearch                = app.lookup("dmSearch");
            var bbscttTypeSeCd          = dmSearch.getValue("BBSCTT_TYPE_SE_CD");
            var vcGrpEtc                = app.lookup("grpEtc");
            var vcGrpEtc2               = app.lookup("grpEtc2");
            var dsList                  = app.lookup("dsList");
            var selectSrvyResultList    = app.lookup("selectSrvyResultList");
            var vcGrpData               = app.lookup("grpData");
                        
            // 이음e는 테이블이 다름            
            if (bbscttTypeSeCd != "03") {
                if (dsList.getRowCount() > 10) {
                    rspnsCnDtl          =   dsList.getValue(10, "RSPNS_CN");
                    rspnsCnChttTimeDtl  =   dsList.getValue(11, "RSPNS_CN");
                }
    
                if (bbscttTypeSeCd == "05") {
                    vcGrpData.getLayout().setRowVisible(1, true);
                    
                    vcGrpEtc.getLayout().setRowVisible(0, true);
                    vcGrpEtc.getLayout().setRowVisible(1, false);
    
                    vcGrpEtc2.getLayout().setRowVisible(0, false);    
                    
                    app.lookup("txa1").value    =  rspnsCnDtl;                                
                }else if (bbscttTypeSeCd == "24") {
                    vcGrpData.getLayout().setRowVisible(1, true);
                    vcGrpData.getLayout().setRowVisible(2, true);
                    
                    vcGrpEtc.getLayout().setRowVisible(0, true);
                    vcGrpEtc.getLayout().setRowVisible(1, false);
                                    
                    vcGrpEtc2.getLayout().setRowVisible(0, true);
                    app.lookup("txa1").value    =  rspnsCnDtl;                
                    app.lookup("ipb6").value    =  "오늘 상담을 시작하기까지 " + rspnsCnChttTimeDtl +  "분을 기다렸다 ";
                }
                
                
                dsList.copyToDataSet(selectSrvyResultList, "QESITM_ESNTAL_NO < 11");
                //console.log("selectSrvyResultList : ", app.lookup("selectSrvyResultList").getRowDataRanged());                                   
                //console.log("dsList : ", dsList.getRowDataRanged());
                             
                selectSrvyResultList.commit();                                       
                app.lookup("grd1").redraw(); 
            }else{
                var rspnsCn7Dtl     = "";
                var rspnsCn8Dtl     = "";
                var rspnsCn9Dtl     = "";
                var rspnsCn10Dtl    = "";
                var rspnsCnSelDtl   = "";
                
                if (dsList.getRowCount() > 8) {
                    rspnsCn7Dtl     = dsList.getValue(7, "RSPNS_CN");
                    rspnsCn8Dtl     = dsList.getValue(8, "RSPNS_CN");
                    rspnsCn9Dtl     = dsList.getValue(9, "RSPNS_CN");
                    rspnsCn10Dtl    = dsList.getValue(10, "RSPNS_CN");
                    rspnsCnSelDtl   = "답변 : " +  rspnsCn7Dtl + " 번\n" + "이유 : " +  rspnsCn8Dtl;
                }
                app.lookup("txa2").value    =   rspnsCnSelDtl;
                app.lookup("txa3").value    =   rspnsCn9Dtl;
                app.lookup("txa4").value    =   rspnsCn10Dtl;
                    
                vcGrpData.getLayout().setRowVisible(1, true);
        
                vcGrpEtc.getLayout().setRowVisible(0, false);
                vcGrpEtc.getLayout().setRowVisible(1, true);
                vcGrpEtc.getLayout().setRowVisible(2, true);
                vcGrpEtc.getLayout().setRowVisible(3, true);

                vcGrpEtc2.getLayout().setRowVisible(0, false);    
                                
                dsList.copyToDataSet(selectSrvyResultList, "QESITM_ESNTAL_NO < 8");                
                
                selectSrvyResultList.commit();                                       
                app.lookup("grd1").redraw();                 
            }
                                                                          
            if (dsList.getRowCount() == 0) {
                // util.Msg.alert(app, "설문 결과가 없습니다.");
                // app.close();
            }                                   
                                                           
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var dmSearch    = app.lookup("dmSearch");
    
    if(voInitValue){
        var bbscttNo    = voInitValue["BBSCTT_ESNTAL_NO"];  // 게시글고유번호
        var bbscttCd    = voInitValue["BBSCTT_TYPE_SE_CD"]; // 게시판구분코드        
        
        dmSearch.setValue("BBSCTT_ESNTAL_NO",   bbscttNo);
        dmSearch.setValue("BBSCTT_TYPE_SE_CD",  bbscttCd);
    }
    doList();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "그리드" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var vcGrpData = app.lookup("grpData");
    
//    vcCal.style.css({
//        "position": "absolute",
//        "top": voFloatPort.top,
//        "left": voFloatPort.left,
//        "width": mnCalWidth + "px",
//        "height": mnCalHeight + "px"
//    });
    
    vcGrpData.getLayout().setRowVisible(1, false);    
}

/*
 * "그리드 + 11번" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var vcGrpData = app.lookup("grpData");
    vcGrpData.getLayout().setRowVisible(1, true);
    
    var vcGrpEtc = app.lookup("grpEtc");
    vcGrpEtc.getLayout().setRowVisible(0, true);
    vcGrpEtc.getLayout().setRowVisible(1, false);
}

/*
 * "그리드 +12번" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var vcGrpData = app.lookup("grpData");
    vcGrpData.getLayout().setRowVisible(1, true);
    
    var vcGrpEtc = app.lookup("grpEtc");
    vcGrpEtc.getLayout().setRowVisible(0, true);
    vcGrpEtc.getLayout().setRowVisible(1, true);
}
