/************************************************
 * @파일명 : mngrMntrgSchdlMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Youngtae Yoo
 * @작성일자: 2022. 6. 10. 오후 3:36:37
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
function doSave(param){
	
    // 저장 서브미션 호출
    util.Submit.send(app, param+'', function(pbSuccess){
        if(pbSuccess){
            //doList("save");
//            var inputVal = app.lookup('ipbNm').value;
//            app.lookup('optNm').value = inputVal;
//			app.lookup('ipbNm').visible = false;
//			app.lookup('optNm').visible = true;
			//util.Control.setReadOnly(app, true, "ipbNm");
			//util.Control.redraw(app, "grpData");
			app.close();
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
    
    if(voInitValue.itemData){
    	var item = voInitValue.itemData;
    	console.log(item);
    	var chgWorkYmd = item.WORK_YMD.substr(0,4)+'년'+item.WORK_YMD.substr(4,2)+'월'+item.WORK_YMD.substr(6,2)+'일';
    	
        app.lookup('dmSearch').setValue('CNSLTNT_NM',item.USER_NM);
        app.lookup('dmSearch').setValue('CNSLTNT_ID',item.USER_ID);
        app.lookup('dmSearch').setValue('CNSLTNT_YMD',item.WORK_YMD);
        app.lookup('dmSearch').setValue('CNSLTNT_TIME',item.BGNG_HR+'  ~  '+item.END_HR);
        app.lookup('dmSearch').setValue('DEPT_CD',item.DEPT_CD);
        app.lookup('dmSearch').setValue('TASKWK_SCHDL_SN',item.TASKWK_SCHDL_SN);
        app.lookup('dmSearch').setValue('IS_ADMIN',item.IS_ADMIN);
        app.lookup('dmSearch').setValue('CNSLTNT_YMD_FOR_SHOW',chgWorkYmd);
        
    	//alert(app.lookup('dmSearch').getValue('CNSLTNT_NM')+app.lookup('dmSearch').getValue('INDEX_SN')); //정상
    	//alert(app.lookup('dmSearch').getValue('IS_ADMIN'));
    	util.Submit.send(app, "subOnload", function(pbSuccess){
			if(pbSuccess){
				//console.log(pbSuccess);
			}
		});
    	var isAdmin = app.lookup('dmSearch').getValue('IS_ADMIN');
    	
    	if(isAdmin=='Y'){
    		app.lookup('btnUpdate').visible = true;
    		app.lookup('btnDelete').visible = true;
    	}else{
    		app.lookup('btnUpdate').visible = false;
    		app.lookup('btnDelete').visible = false;
    	}
    	
    	app.lookup('btnSave').visible = false;
    	app.lookup('cmb1').visible = false;

        util.Control.redraw(app, "grpData");
    }
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
	var btnUpdate = e.control;
	
	util.Control.setReadOnly(app, false, "grp1");
	app.lookup('btnSave').visible = true;
	app.lookup('btnUpdate').visible = false;
	app.lookup('btnDelete').visible = false;
	//app.lookup('ipbNm').style.css("tex", value);
	var time = app.lookup('dmSearch').getValue('CNSLTNT_TIME')+'                  =>';
	app.lookup('dmSearch').setValue('CNSLTNT_TIME', time);
	app.lookup('cmb1').visible = true;
	util.Control.redraw(app, "grpData");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;	
	var TOTAL_CNT = 2;
	var CUR_CNT = 3;
	//selectedTimeVal format like '시작시간-사업계획관리번호-해당시간대 회원건수-해당시간대 현재인원수'
	var selectedTimeVal = app.lookup('dmSearch').getValue('SEL_TIMES');
	if(selectedTimeVal == null || selectedTimeVal == '')
		return;
		
	var IsAvaliable = Number(selectedTimeVal.split('-')[TOTAL_CNT]) - Number(selectedTimeVal.split('-')[CUR_CNT]);
	if(IsAvaliable > 0){
		doSave('subUpdate');
		app.close();
	}else{
		util.Msg.confirm(app, "해당 시간대 배정된 인원이 만원입니다.", null, null, null, '안내');
	}
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	app.close({type : "close"});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
	var comSearchInput1 = e.control;
	
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
	var btnDelete = e.control;
	doSave('subDelete');
	app.close();
}
